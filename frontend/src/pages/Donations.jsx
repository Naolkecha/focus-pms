import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { donationAPI, partnerAPI } from '../services/api';
import SuccessModal from '../components/SuccessModal';
import LoadingOverlay from '../components/LoadingOverlay';

function Donations() {
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showAddPartnerModal, setShowAddPartnerModal] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [currentUser] = useState(() => JSON.parse(localStorage.getItem('user') || '{}'));
  const [addingPartner, setAddingPartner] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [modalType, setModalType] = useState('success');
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    paymentMethod: '',
    dateRange: '',
  });
  const [formData, setFormData] = useState({
    partnerId: '',
    amount: '',
    paymentMethod: 'bank_transfer',
    donationDate: new Date().toISOString().split('T')[0],
    paymentReference: '',
    notes: '',
  });
  const [receiptFile, setReceiptFile] = useState(null);
  const [newPartnerData, setNewPartnerData] = useState({
    type: 'individual',
    firstName: '',
    lastName: '',
    organizationName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const [verifyData, setVerifyData] = useState({
    isVerified: true,
    verificationNotes: '',
  });
  const [error, setError] = useState('');

  const showSuccess = (message) => {
    setSuccessMessage(message);
    setModalType('success');
    setShowSuccessModal(true);
    setTimeout(() => setShowSuccessModal(false), 3000);
  };

  const showErrorModal = (message) => {
    setSuccessMessage(message);
    setModalType('error');
    setShowSuccessModal(true);
  };

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      const params = {};
      if (filters.search) params.q = filters.search;
      if (filters.status) params.status = filters.status;
      if (filters.paymentMethod) params.paymentMethod = filters.paymentMethod;

      // Add date range filter
      if (filters.dateRange) {
        const now = new Date();
        let startDate, endDate;

        switch (filters.dateRange) {
          case 'today':
            startDate = new Date(now.setHours(0, 0, 0, 0));
            endDate = new Date(now.setHours(23, 59, 59, 999));
            break;
          case 'this_week':
            const firstDay = now.getDate() - now.getDay();
            startDate = new Date(now.setDate(firstDay));
            startDate.setHours(0, 0, 0, 0);
            endDate = new Date();
            break;
          case 'this_month':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
            break;
          case 'last_month':
            startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
            endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
            break;
          case 'last_3_months':
            startDate = new Date(now.getFullYear(), now.getMonth() - 3, 1);
            endDate = new Date();
            break;
          case 'last_6_months':
            startDate = new Date(now.getFullYear(), now.getMonth() - 6, 1);
            endDate = new Date();
            break;
          case 'this_year':
            startDate = new Date(now.getFullYear(), 0, 1);
            endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
            break;
          case 'last_year':
            startDate = new Date(now.getFullYear() - 1, 0, 1);
            endDate = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
            break;
          default:
            break;
        }

        if (startDate && endDate) {
          params.startDate = startDate.toISOString();
          params.endDate = endDate.toISOString();
        }
      }

      // Filter donations by staff member if current user is staff
      if (currentUser.role === 'staff') {
        params.donatedForStaffId = currentUser.id;
      }

      const partnerParams = {};
      // Staff only see their own partners
      if (currentUser.role === 'staff') {
        partnerParams.relationshipOwnerId = currentUser.id;
      }

      const [donationsRes, partnersRes] = await Promise.all([
        donationAPI.getAll(params),
        partnerAPI.getAll(partnerParams),
      ]);

      setDonations(donationsRes.data.data || []);
      setPartners(partnersRes.data.data || []);
    } catch (error) {
      console.error('Failed to load donations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPartner = async (e) => {
    e.preventDefault();
    setError('');
    setAddingPartner(true);
    setSubmitting(true);

    try {
      const partnerData = {
        type: newPartnerData.type,
        email: newPartnerData.email,
        phone: newPartnerData.phone,
        address: newPartnerData.address,
        city: newPartnerData.city,
        state: newPartnerData.state,
        zipCode: newPartnerData.zipCode,
      };

      // Only add fields based on type
      if (newPartnerData.type === 'individual') {
        partnerData.firstName = newPartnerData.firstName;
        partnerData.lastName = newPartnerData.lastName;
      } else {
        partnerData.organizationName = newPartnerData.organizationName;
      }

      // If staff is adding, set themselves as relationship owner
      if (currentUser.role === 'staff') {
        partnerData.relationshipOwnerId = currentUser.id;
      }
      
      const response = await partnerAPI.create(partnerData);
      const newPartner = response.data.data;
      
      // Add to partners list
      setPartners([...partners, newPartner]);
      
      // Select the new partner
      setFormData({ ...formData, partnerId: newPartner.id });
      
      showSuccess('Partner added successfully!');
      
      // Close modal and reset
      setShowAddPartnerModal(false);
      setNewPartnerData({
        type: 'individual',
        firstName: '',
        lastName: '',
        organizationName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
      });
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to add partner';
      setError(errorMsg);
      showErrorModal(errorMsg);
    } finally {
      setAddingPartner(false);
      setSubmitting(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // Validate: either FT number or receipt is required
      if (!formData.paymentReference && !receiptFile) {
        const errorMsg = 'Please provide either an FT number or upload a receipt';
        setError(errorMsg);
        showErrorModal(errorMsg);
        return;
      }

      setSubmitting(true);
      const submitFormData = new FormData();
      submitFormData.append('partnerId', formData.partnerId);
      submitFormData.append('amount', formData.amount);
      submitFormData.append('paymentMethod', formData.paymentMethod);
      submitFormData.append('donationDate', formData.donationDate);
      submitFormData.append('status', 'pending');
      
      if (formData.paymentReference) {
        submitFormData.append('paymentReference', formData.paymentReference);
      }
      
      if (formData.notes) {
        submitFormData.append('notes', formData.notes);
      }
      
      // Note: For staff, donatedForStaffId is automatically set by backend from JWT token
      
      // Add receipt file if uploaded
      if (receiptFile) {
        submitFormData.append('receipt', receiptFile);
      }

      await donationAPI.create(submitFormData);
      showSuccess('Donation recorded successfully! Awaiting verification.');
      setShowModal(false);
      setFormData({
        partnerId: '',
        amount: '',
        paymentMethod: 'bank_transfer',
        donationDate: new Date().toISOString().split('T')[0],
        paymentReference: '',
        notes: '',
      });
      setReceiptFile(null);
      loadData();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to create donation';
      setError(errorMsg);
      showErrorModal(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');

    try {
      setSubmitting(true);
      await donationAPI.verifyReceipt(selectedDonation.id, verifyData);
      showSuccess('Donation verified and completed successfully!');
      setShowVerifyModal(false);
      setSelectedDonation(null);
      setVerifyData({ isVerified: true, verificationNotes: '' });
      loadData();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to verify donation';
      setError(errorMsg);
      showErrorModal(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const openVerifyModal = (donation) => {
    setSelectedDonation(donation);
    setVerifyData({
      isVerified: true,
      verificationNotes: '',
    });
    setShowVerifyModal(true);
  };

  const getStatusBadgeColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-700',
      completed: 'bg-green-100 text-green-700',
      failed: 'bg-red-100 text-red-700',
      refunded: 'bg-gray-100 text-gray-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {currentUser.role === 'staff' ? 'My Support Donations' : 'Donations'}
          </h1>
          <p className="mt-2 text-gray-600">
            {currentUser.role === 'staff' 
              ? 'Record donations from partners supporting your ministry' 
              : 'Track and manage all donations'}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
        >
          + Record Donation
        </button>
      </div>

      <div className="bg-white rounded-lg shadow mb-6 p-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <input
            type="text"
            placeholder="Search by partner or campaign..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={filters.dateRange}
            onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Time</option>
            <option value="today">Today</option>
            <option value="this_week">This Week</option>
            <option value="this_month">This Month</option>
            <option value="last_month">Last Month</option>
            <option value="last_3_months">Last 3 Months</option>
            <option value="last_6_months">Last 6 Months</option>
            <option value="this_year">This Year</option>
            <option value="last_year">Last Year</option>
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
          <select
            value={filters.paymentMethod}
            onChange={(e) => setFilters({ ...filters, paymentMethod: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Methods</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="cash">Cash</option>
            <option value="check">Check</option>
            <option value="mobile_money">Mobile Money</option>
          </select>
          <button
            onClick={() => setFilters({ search: '', status: '', paymentMethod: '', dateRange: '' })}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading donations...</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Partner</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">FT Number</th>
                {(currentUser.role === 'admin' || currentUser.role === 'manager') && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">For Staff</th>
                )}
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Method</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {donations.map((donation) => (
                <tr key={donation.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {donation.partner?.firstName} {donation.partner?.lastName}
                    </div>
                    <div className="text-sm text-gray-500">{donation.partner?.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-green-600 font-semibold">
                      ETB {donation.amount?.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {donation.paymentReference ? (
                      <span className="font-mono text-gray-900 bg-gray-100 px-2 py-1 rounded">
                        {donation.paymentReference}
                      </span>
                    ) : (
                      <span className="text-gray-400 italic">-</span>
                    )}
                  </td>
                  {(currentUser.role === 'admin' || currentUser.role === 'manager') && (
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {donation.donatedForStaff ? (
                        <div>
                          <div className="font-medium text-gray-900">
                            {donation.donatedForStaff.firstName} {donation.donatedForStaff.lastName}
                          </div>
                          <div className="text-xs text-gray-500">{donation.donatedForStaff.email}</div>
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">General Ministry</span>
                      )}
                    </td>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {donation.paymentMethod?.replace('_', ' ')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {new Date(donation.donationDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      donation.status === 'completed'
                        ? 'bg-green-100 text-green-700'
                        : donation.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {donation.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => navigate(`/donations/${donation.id}`)}
                      className="text-indigo-600 hover:text-indigo-800 font-medium mr-3"
                    >
                      View Details
                    </button>
                    {donation.status === 'pending' && (currentUser.role === 'admin' || currentUser.role === 'manager') && (
                      <button
                        onClick={() => openVerifyModal(donation)}
                        className="text-blue-600 hover:text-blue-800 font-medium mr-3"
                      >
                        Verify & Complete
                      </button>
                    )}
                    {donation.receiptUrl && (
                      <a
                        href={`http://localhost:3000${donation.receiptUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-600 hover:text-green-800 font-medium"
                      >
                        View Receipt
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {donations.length === 0 && (
            <div className="text-center py-12 text-gray-500">No donations found</div>
          )}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <svg className="w-8 h-8 text-white mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <h2 className="text-2xl font-bold text-white mb-1">
                      {currentUser.role === 'staff' ? 'Record Support Donation' : 'Record Donation'}
                    </h2>
                    <p className="text-blue-100 text-sm">
                      {currentUser.role === 'staff'
                        ? 'Record a donation from a partner who deposited money for your ministry support'
                        : 'Record a donation that a partner deposited to the ministry account'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-white hover:bg-blue-800 rounded-full p-2 transition"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="px-8 py-6">
              {error && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-lg flex items-start">
                  <svg className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <form onSubmit={handleCreate} className="space-y-6">
                {/* Info Banner */}
                {currentUser.role !== 'staff' && (
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg className="h-6 w-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-blue-800 leading-relaxed">
                          Record donations that partners deposited to the ministry account. Donation will be marked as <span className="font-semibold">"Pending"</span> and require verification before being completed.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Partner Selection */}
                <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                  <label className="flex items-center text-sm font-semibold text-gray-800 mb-3">
                    <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Partner Who Donated <span className="text-red-500 ml-1">*</span>
                  </label>
                  <div className="flex space-x-2">
                    <select
                      value={formData.partnerId}
                      onChange={(e) => setFormData({ ...formData, partnerId: e.target.value })}
                      required
                      className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition"
                    >
                      <option value="">Select the partner who made this donation</option>
                      {partners.map((partner) => (
                        <option key={partner.id} value={partner.id}>
                          {partner.firstName} {partner.lastName} {partner.organizationName ? `(${partner.organizationName})` : ''}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowAddPartnerModal(true)}
                      className="px-5 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition shadow-md hover:shadow-lg whitespace-nowrap font-medium"
                    >
                      + New
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-gray-600 flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    Who deposited money to the ministry account?
                  </p>
                </div>

                {/* Only show staff selector for admin/manager */}
                {(currentUser.role === 'admin' || currentUser.role === 'manager') && (
                  <div className="bg-purple-50 rounded-xl p-5 border border-purple-200">
                    <label className="flex items-center text-sm font-semibold text-gray-800 mb-3">
                      <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Donated For Staff Member (Optional)
                    </label>
                    <select
                      value={formData.donatedForStaffId}
                      onChange={(e) => setFormData({ ...formData, donatedForStaffId: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white transition"
                    >
                      <option value="">General Ministry / Not for specific staff</option>
                      {staffMembers.map((staff) => (
                        <option key={staff.id} value={staff.id}>
                          {staff.firstName} {staff.lastName} - {staff.email}
                        </option>
                      ))}
                    </select>
                    <p className="mt-2 text-xs text-purple-700 flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      If this donation is for a specific staff member's support (MPD), select them here
                    </p>
                  </div>
                )}

                {/* Info for staff users */}
                {currentUser.role === 'staff' && (
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-300 rounded-xl p-4">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-green-800 leading-relaxed">
                          <strong className="font-semibold">MPD Support:</strong> This donation will automatically be recorded for your ministry support.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Only show campaign for admin/manager */}
                {(currentUser.role === 'admin' || currentUser.role === 'manager') && (
                  <div className="bg-amber-50 rounded-xl p-5 border border-amber-200">
                    <label className="flex items-center text-sm font-semibold text-gray-800 mb-3">
                      <svg className="w-5 h-5 mr-2 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                      Campaign (Optional)
                    </label>
                    <select
                      value={formData.campaignId}
                      onChange={(e) => setFormData({ ...formData, campaignId: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white transition"
                    >
                      <option value="">-- No Campaign (Leave Empty) --</option>
                      {campaigns.map((campaign) => (
                        <option key={campaign.id} value={campaign.id}>
                          {campaign.name}
                        </option>
                      ))}
                    </select>
                    <p className="mt-2 text-xs text-amber-700 flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      Leave empty if this donation is not for a specific campaign
                    </p>
                  </div>
                )}

                {/* Amount and Date */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-green-50 rounded-xl p-5 border border-green-200">
                    <label className="flex items-center text-sm font-semibold text-gray-800 mb-3">
                      <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Amount <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold text-sm">ETB</span>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        required
                        placeholder="0.00"
                        className="w-full pl-16 pr-4 py-3 border-2 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white transition text-lg font-semibold"
                      />
                    </div>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-5 border border-blue-200">
                    <label className="flex items-center text-sm font-semibold text-gray-800 mb-3">
                      <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Deposit Date <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.donationDate}
                      onChange={(e) => setFormData({ ...formData, donationDate: e.target.value })}
                      required
                      className="w-full px-4 py-3 border-2 border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition"
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-200">
                  <label className="flex items-center text-sm font-semibold text-gray-800 mb-3">
                    <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                    Payment Method
                  </label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white transition"
                  >
                    <option value="bank_transfer">Bank Deposit / Transfer</option>
                    <option value="cash">Cash</option>
                    <option value="check">Check</option>
                    <option value="mobile_money">Mobile Money</option>
                  </select>
                </div>

                {/* FT Number and Receipt Upload */}
                <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-xl p-5 border-2 border-rose-300">
                  <div className="flex items-start mb-4">
                    <svg className="w-6 h-6 mr-2 text-rose-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-800">Payment Verification</h3>
                      <p className="text-xs text-gray-600 mt-1">Provide FT number OR upload receipt (at least one required)</p>
                    </div>
                  </div>

                  {/* FT Number */}
                  <div className="mb-4">
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <svg className="w-4 h-4 mr-1.5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                      </svg>
                      FT Number / Transaction Reference
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={formData.paymentReference}
                        onChange={(e) => setFormData({ ...formData, paymentReference: e.target.value })}
                        placeholder="e.g., FT2024031300123"
                        className="w-full px-4 py-3 border-2 border-rose-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent bg-white transition font-mono text-sm"
                      />
                      {formData.paymentReference && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="flex items-center my-4">
                    <div className="flex-1 border-t border-rose-300"></div>
                    <span className="px-3 text-xs text-gray-500 font-medium">OR</span>
                    <div className="flex-1 border-t border-rose-300"></div>
                  </div>

                  {/* Receipt Upload */}
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <svg className="w-4 h-4 mr-1.5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      Upload Receipt / Proof of Payment
                    </label>
                    <input
                      type="file"
                      onChange={(e) => setReceiptFile(e.target.files[0])}
                      accept="image/*,.pdf"
                      className="w-full px-4 py-3 border-2 border-rose-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent bg-white transition file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-rose-600 file:text-white hover:file:bg-rose-700 file:transition file:cursor-pointer"
                    />
                    <p className="mt-2 text-xs text-rose-700 flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      Bank receipt, deposit slip, or screenshot (JPG, PNG, PDF)
                    </p>
                  </div>
                </div>

                {/* Notes */}
                <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                  <label className="flex items-center text-sm font-semibold text-gray-800 mb-3">
                    <svg className="w-5 h-5 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Notes / Reference Number
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows="3"
                    placeholder="Bank reference number, transaction ID, or any additional notes..."
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent bg-white transition resize-none"
                  />
                </div>
              </form>
            </div>

            {/* Footer with Actions */}
            <div className="bg-gray-50 px-8 py-5 rounded-b-2xl border-t border-gray-200 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium shadow-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="donation-form"
                onClick={handleCreate}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition font-semibold shadow-md hover:shadow-lg flex items-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Record Donation
              </button>
            </div>
          </div>
        </div>
      )}

      {showVerifyModal && selectedDonation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Verify Donation</h2>
            
            <div className="mb-4 p-4 bg-gray-50 rounded-md">
              <p className="text-sm text-gray-600">Partner: <span className="font-medium text-gray-900">
                {selectedDonation.partner?.firstName} {selectedDonation.partner?.lastName}
              </span></p>
              <p className="text-sm text-gray-600">Amount: <span className="font-medium text-green-600">
                ETB {selectedDonation.amount?.toLocaleString()}
              </span></p>
              {selectedDonation.receiptUrl && (
                <a
                  href={`http://localhost:3000${selectedDonation.receiptUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-800 mt-2 inline-block"
                >
                  View Receipt →
                </a>
              )}
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Verification Status</label>
                <select
                  value={verifyData.isVerified}
                  onChange={(e) => setVerifyData({ ...verifyData, isVerified: e.target.value === 'true' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="true">Verified - Approve</option>
                  <option value="false">Rejected - Decline</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={verifyData.verificationNotes}
                  onChange={(e) => setVerifyData({ ...verifyData, verificationNotes: e.target.value })}
                  rows="3"
                  placeholder="Add verification notes..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowVerifyModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-white rounded-md transition ${
                    verifyData.isVerified
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {verifyData.isVerified ? 'Approve' : 'Reject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Partner Modal */}
      {showAddPartnerModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Add New Partner</h2>
            {currentUser.role === 'staff' && (
              <p className="text-sm text-green-600 mb-4">
                This partner will be added to your support network
              </p>
            )}
            
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleAddPartner} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={newPartnerData.type}
                  onChange={(e) => setNewPartnerData({ ...newPartnerData, type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="individual">Individual</option>
                  <option value="organization">Organization</option>
                  <option value="church">Church</option>
                  <option value="corporate">Corporate</option>
                </select>
              </div>

              {newPartnerData.type === 'individual' ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newPartnerData.firstName}
                      onChange={(e) => setNewPartnerData({ ...newPartnerData, firstName: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newPartnerData.lastName}
                      onChange={(e) => setNewPartnerData({ ...newPartnerData, lastName: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Organization Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newPartnerData.organizationName}
                    onChange={(e) => setNewPartnerData({ ...newPartnerData, organizationName: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={newPartnerData.email}
                    onChange={(e) => setNewPartnerData({ ...newPartnerData, email: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={newPartnerData.phone}
                    onChange={(e) => setNewPartnerData({ ...newPartnerData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  value={newPartnerData.address}
                  onChange={(e) => setNewPartnerData({ ...newPartnerData, address: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={newPartnerData.city}
                    onChange={(e) => setNewPartnerData({ ...newPartnerData, city: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <input
                    type="text"
                    value={newPartnerData.state}
                    onChange={(e) => setNewPartnerData({ ...newPartnerData, state: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Zip Code</label>
                  <input
                    type="text"
                    value={newPartnerData.zipCode}
                    onChange={(e) => setNewPartnerData({ ...newPartnerData, zipCode: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddPartnerModal(false);
                    setNewPartnerData({
                      type: 'individual',
                      firstName: '',
                      lastName: '',
                      organizationName: '',
                      email: '',
                      phone: '',
                      address: '',
                      city: '',
                      state: '',
                      zipCode: '',
                    });
                    setError('');
                  }}
                  disabled={addingPartner}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingPartner}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition disabled:opacity-50"
                >
                  {addingPartner ? 'Adding...' : 'Add Partner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <SuccessModal 
        show={showSuccessModal}
        message={successMessage}
        type={modalType}
        onClose={() => setShowSuccessModal(false)}
      />

      <LoadingOverlay show={submitting} message="Processing..." />
    </div>
  );
}

export default Donations;
