import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { donationAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import SuccessModal from '../components/SuccessModal';
import LoadingOverlay from '../components/LoadingOverlay';

function DonationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [modalType, setModalType] = useState('success');
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verifyData, setVerifyData] = useState({
    isVerified: true,
    verificationNotes: '',
  });
  const [currentUser] = useState(() => JSON.parse(localStorage.getItem('user') || '{}'));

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
    loadDonation();
  }, [id]);

  const loadDonation = async () => {
    try {
      const response = await donationAPI.getById(id);
      console.log('Donation loaded:', response.data);
      setDonation(response.data.data);
    } catch (error) {
      console.error('Failed to load donation:', error);
      console.error('Error details:', error.response?.data);
      showErrorModal(error.response?.data?.error || 'Failed to load donation details');
      setDonation(null); // Explicitly set to null to show "not found" message
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      await donationAPI.verifyReceipt(id, verifyData);
      showSuccess('Donation verified and completed successfully!');
      setShowVerifyModal(false);
      setVerifyData({ isVerified: true, verificationNotes: '' });
      loadDonation();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to verify donation';
      showErrorModal(errorMsg);
    } finally {
      setSubmitting(false);
    }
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (!donation) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Donation Not Found</h2>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-3">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-2"
        >
          <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Donation Details</h1>
            <p className="text-xs text-gray-500 mt-1">ID: {donation.id}</p>
          </div>
          {donation.status === 'pending' && (currentUser.role === 'admin' || currentUser.role === 'manager') && (
            <button
              onClick={() => setShowVerifyModal(true)}
              className="mt-2 sm:mt-0 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-sm"
            >
              Verify & Complete
            </button>
          )}
        </div>
      </div>

      {/* Main Content - Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 overflow-hidden">
        {/* Left Column - Details */}
        <div className="bg-white rounded-lg shadow-md overflow-y-auto">
          <div className="p-4 space-y-5">
            {/* Amount and Status Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-3 rounded-lg border border-green-200">
                <h3 className="text-xs font-medium text-green-700 mb-1">Amount</h3>
                <p className="text-xl font-bold text-green-700">
                  ETB {parseFloat(donation.amount).toLocaleString()}
                </p>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-3 rounded-lg border border-blue-200">
                <h3 className="text-xs font-medium text-blue-700 mb-1">Status</h3>
                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeColor(donation.status)}`}>
                  {donation.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Partner Information */}
            <div className="border-t border-gray-200 pt-4">
              <h2 className="text-base font-bold text-gray-900 mb-3">Partner Information</h2>
              <div className="space-y-3">
                <div>
                  <h3 className="text-xs font-medium text-gray-500 mb-1">Name</h3>
                  <p className="text-sm font-semibold text-gray-900">
                    {donation.partner?.firstName} {donation.partner?.lastName}
                    {donation.partner?.organizationName && (
                      <span className="block text-xs text-gray-600 mt-0.5">{donation.partner.organizationName}</span>
                    )}
                  </p>
                </div>
                {donation.partner?.email && (
                  <div>
                    <h3 className="text-xs font-medium text-gray-500 mb-1">Email</h3>
                    <p className="text-sm text-gray-900">{donation.partner.email}</p>
                  </div>
                )}
                {donation.partner?.phone && (
                  <div>
                    <h3 className="text-xs font-medium text-gray-500 mb-1">Phone</h3>
                    <p className="text-sm text-gray-900">{donation.partner.phone}</p>
                  </div>
                )}
                <div>
                  <h3 className="text-xs font-medium text-gray-500 mb-1">Partner Type</h3>
                  <p className="text-sm text-gray-900 capitalize">{donation.partner?.type}</p>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div className="border-t border-gray-200 pt-4">
              <h2 className="text-base font-bold text-gray-900 mb-3">Payment Information</h2>
              <div className="space-y-3">
                <div>
                  <h3 className="text-xs font-medium text-gray-500 mb-1">Payment Method</h3>
                  <p className="text-sm text-gray-900 capitalize">
                    {donation.paymentMethod.replace('_', ' ')}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-gray-500 mb-1">Donation Date</h3>
                  <p className="text-sm text-gray-900">
                    {new Date(donation.donationDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                {donation.paymentReference && (
                  <div>
                    <h3 className="text-xs font-medium text-gray-500 mb-1">FT Number</h3>
                    <p className="text-sm text-gray-900 font-mono bg-gray-50 px-2 py-1.5 rounded border border-gray-200">
                      {donation.paymentReference}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Allocation */}
            {(donation.campaign || donation.donatedForStaff) && (
              <div className="border-t border-gray-200 pt-4">
                <h2 className="text-base font-bold text-gray-900 mb-3">Allocation</h2>
                <div className="space-y-3">
                  {donation.campaign && (
                    <div>
                      <h3 className="text-xs font-medium text-gray-500 mb-1">Campaign</h3>
                      <p className="text-sm text-gray-900">{donation.campaign.name}</p>
                      {donation.campaign.description && (
                        <p className="text-xs text-gray-600 mt-1">{donation.campaign.description}</p>
                      )}
                    </div>
                  )}
                  {donation.donatedForStaff && (
                    <div>
                      <h3 className="text-xs font-medium text-gray-500 mb-1">Donated For Staff</h3>
                      <p className="text-sm text-gray-900">
                        {donation.donatedForStaff.firstName} {donation.donatedForStaff.lastName}
                      </p>
                      <p className="text-xs text-gray-600 capitalize">{donation.donatedForStaff.role}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Notes */}
            {donation.notes && (
              <div className="border-t border-gray-200 pt-4">
                <h2 className="text-base font-bold text-gray-900 mb-2">Notes</h2>
                <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-200">
                  {donation.notes}
                </p>
              </div>
            )}

            {/* Verification Notes */}
            {donation.verificationNotes && (
              <div className="border-t border-gray-200 pt-4">
                <h2 className="text-base font-bold text-gray-900 mb-2">Verification Notes</h2>
                <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg border border-blue-200">
                  {donation.verificationNotes}
                </p>
              </div>
            )}

            {/* Tracking Information */}
            <div className="border-t border-gray-200 pt-4">
              <h2 className="text-base font-bold text-gray-900 mb-3">Tracking Information</h2>
              <div className="space-y-3">
                <div>
                  <h3 className="text-xs font-medium text-gray-500 mb-1">Created At</h3>
                  <p className="text-sm text-gray-900">
                    {new Date(donation.createdAt).toLocaleString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                {donation.status === 'completed' && (
                  <div>
                    <h3 className="text-xs font-medium text-gray-500 mb-1">Status</h3>
                    <p className="text-sm text-green-600 font-medium">
                      Verified and Completed
                    </p>
                    {donation.updatedAt && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        {new Date(donation.updatedAt).toLocaleString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Receipt Image */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-base font-bold text-gray-900">Receipt</h2>
          </div>
          <div className="flex-1 overflow-y-auto bg-gray-100 p-4">
            {donation.receiptUrl ? (
              <div className="h-full flex items-start justify-center">
                {donation.receiptFileName && donation.receiptFileName.toLowerCase().endsWith('.pdf') ? (
                  // PDF viewer
                  <div className="w-full h-full flex flex-col items-center justify-center p-8">
                    <svg className="h-20 w-20 mb-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                    </svg>
                    <p className="text-lg font-semibold text-gray-900 mb-2">PDF Receipt</p>
                    <p className="text-sm text-gray-600 mb-4">{donation.receiptFileName}</p>
                    <a
                      href={`http://localhost:3000${donation.receiptUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium shadow-md hover:shadow-lg"
                    >
                      Open PDF Receipt
                    </a>
                    <div className="mt-6 w-full border-t pt-6">
                      <iframe
                        src={`http://localhost:3000${donation.receiptUrl}`}
                        className="w-full h-96 border-2 border-gray-300 rounded-lg"
                        title="Receipt PDF Preview"
                      />
                    </div>
                  </div>
                ) : (
                  // Image viewer
                  <>
                    <img
                      src={`http://localhost:3000${donation.receiptUrl}`}
                      alt="Donation Receipt"
                      className="max-w-full h-auto rounded-lg shadow-lg"
                      crossOrigin="anonymous"
                      onLoad={(e) => {
                        console.log('Receipt image loaded successfully');
                      }}
                      onError={(e) => {
                        console.error('Receipt image failed to load:', e.target.src);
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                    <div style={{ display: 'none' }} className="flex-col items-center justify-center text-center p-8">
                      <svg className="h-16 w-16 mx-auto mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-base font-medium text-gray-700 mb-2">Receipt image not available</p>
                      <a
                        href={`http://localhost:3000${donation.receiptUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                      >
                        Try opening in new tab
                      </a>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8">
                <svg className="h-16 w-16 mx-auto mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-base font-medium text-gray-700">No receipt uploaded</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Verify Modal */}
      {showVerifyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Verify Donation</h2>
            
            <div className="mb-4 p-3 bg-gray-50 rounded-md">
              <p className="text-sm text-gray-600">Amount: <span className="font-bold text-gray-900">
                ETB {parseFloat(donation.amount).toLocaleString()}
              </span></p>
              <p className="text-sm text-gray-600">Partner: <span className="font-medium text-gray-900">
                {donation.partner?.firstName} {donation.partner?.lastName}
              </span></p>
            </div>

            {donation.receiptUrl && (
              <div className="mb-4">
                <a
                  href={`http://localhost:3000${donation.receiptUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Receipt in New Tab
                </a>
              </div>
            )}

            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Verification Status</label>
                <select
                  value={verifyData.isVerified}
                  onChange={(e) => setVerifyData({ ...verifyData, isVerified: e.target.value === 'true' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                >
                  <option value="true">Verified - Approve</option>
                  <option value="false">Rejected - Decline</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Verification Notes</label>
                <textarea
                  value={verifyData.verificationNotes}
                  onChange={(e) => setVerifyData({ ...verifyData, verificationNotes: e.target.value })}
                  rows="3"
                  placeholder="Add verification notes..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowVerifyModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition text-sm"
                >
                  {verifyData.isVerified ? 'Approve & Complete' : 'Reject'}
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
        onClose={() => {
          setShowSuccessModal(false);
          if (modalType === 'success') {
            navigate(-1);
          }
        }}
      />

      <LoadingOverlay show={submitting} message="Processing..." />
    </div>
  );
}

export default DonationDetails;
