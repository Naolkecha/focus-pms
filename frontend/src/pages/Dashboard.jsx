import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { dashboardAPI } from '../services/api';
import Card from '../components/Card';
import Badge from '../components/Badge';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';
import focusLogo from '../assets/focus_logo.png';

function Dashboard() {
  console.log('Dashboard component rendering...');
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [recentDonations, setRecentDonations] = useState([]);
  const [topPartners, setTopPartners] = useState([]);
  const [stats, setStats] = useState({
    totalRaised: 0,
    donorCount: 0,
    thisMonth: 0,
    completedCount: 0,
    completedAmount: 0,
    pendingCount: 0,
    pendingAmount: 0,
    totalDonations: 0,
  });
  const [user] = useState(() => JSON.parse(localStorage.getItem('user') || '{}'));
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [modalType, setModalType] = useState('success');

  useEffect(() => {
    console.log('Dashboard mounted, loading data...');
    loadMySupport();
  }, []);

  const loadMySupport = async () => {
    try {
      console.log('Loading my support data...');
      setLoading(true);
      
      const response = await dashboardAPI.getMySupport();
      console.log('Dashboard API response:', response);
      const { stats, recentDonations, topPartners } = response.data.data;
      
      setRecentDonations(recentDonations || []);
      setTopPartners(topPartners || []);
      setStats(stats || {
        totalRaised: 0,
        donorCount: 0,
        thisMonth: 0,
        completedCount: 0,
        completedAmount: 0,
        pendingCount: 0,
        pendingAmount: 0,
        totalDonations: 0
      });
    } catch (error) {
      console.error('Failed to load support data:', error);
      setSuccessMessage('Failed to load support data. Please try again.');
      setModalType('error');
      setShowSuccessModal(true);
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (message) => {
    setSuccessMessage(message);
    setModalType('success');
    setShowSuccessModal(true);
    setTimeout(() => {
      setShowSuccessModal(false);
    }, 3000);
  };

  const showErrorModal = (message) => {
    setSuccessMessage(message);
    setModalType('error');
    setShowSuccessModal(true);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
    }).format(amount);
  };

  const formatCompactCurrency = (amount) => {
    const num = parseFloat(amount) || 0;
    if (num >= 1000000000) {
      return `ETB ${(num / 1000000000).toFixed(1)}B`;
    }
    if (num >= 1000000) {
      return `ETB ${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `ETB ${(num / 1000).toFixed(1)}K`;
    }
    return `ETB ${num.toLocaleString()}`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };


  return (
    <div className="space-y-4 md:space-y-6 pb-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-lg p-4 sm:p-6 md:p-8 text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4 mb-3 md:mb-4">
          <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-white rounded-full flex items-center justify-center flex-shrink-0 p-2">
            <img src={focusLogo} alt="Focus Ministry" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">My Support Dashboard</h1>
            <p className="text-blue-100 mt-1 text-sm sm:text-base">Ministry Partner Development (MPD) Overview</p>
          </div>
        </div>
        <p className="text-blue-50 text-sm sm:text-base leading-relaxed">
          Track your ministry support, view donations from your partners, and monitor your funding progress. 
          Your faithful partners make your ministry possible through their generous support.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
        <StatCard
          title="Total Support Raised"
          value={formatCompactCurrency(stats.totalRaised)}
          color="green"
        />
        
        <StatCard
          title="Support Partners"
          value={stats.donorCount}
          subtitle="Faithful donors"
          color="blue"
        />
        
        <StatCard
          title="This Month"
          value={formatCompactCurrency(stats.thisMonth)}
          subtitle={new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          color="indigo"
        />
        
        <StatCard
          title="Completed"
          value={stats.completedCount}
          subtitle={`${formatCompactCurrency(stats.completedAmount)} verified`}
          color="green"
        />
      </div>

      {/* Pending Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
        <StatCard
          title="Pending Verification"
          value={stats.pendingCount}
          subtitle={`${formatCompactCurrency(stats.pendingAmount)} awaiting approval`}
          color="yellow"
        />
        
        <StatCard
          title="Total Donations"
          value={stats.totalDonations}
          subtitle="All time records"
          color="purple"
        />
      </div>

      {/* MPD Model Info */}
      <Card>
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 p-4 sm:p-5 md:p-6 rounded-lg">
          <div className="flex flex-col sm:flex-row items-start space-y-3 sm:space-y-0 sm:space-x-4">
            <div className="flex-shrink-0">
              <svg className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 mb-2">Ministry Partner Development Model</h3>
              <p className="text-sm sm:text-base text-gray-700 mb-3 leading-relaxed">
                As a ministry staff member, you raise 100% of your budget through faithful partners who believe in your mission. 
                This includes your salary, benefits, travel, and ministry materials.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mt-4">
                <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm">
                  <h4 className="font-semibold text-blue-600 mb-1 text-sm sm:text-base">Radical Dependence</h4>
                  <p className="text-xs sm:text-sm text-gray-600">Faith-based funding requires trust in God and your partners</p>
                </div>
                <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm">
                  <h4 className="font-semibold text-blue-600 mb-1 text-sm sm:text-base">Direct Accountability</h4>
                  <p className="text-xs sm:text-sm text-gray-600">Transparent with partners about your ministry impact</p>
                </div>
                <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm">
                  <h4 className="font-semibold text-blue-600 mb-1 text-sm sm:text-base">Mission Focused</h4>
                  <p className="text-xs sm:text-sm text-gray-600">Driven by conviction, not corporate salary</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Recent Donations */}
      <Card>
        <div className="p-4 sm:p-5 md:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 space-y-2 sm:space-y-0">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">Recent Support Donations</h2>
            <div className="flex items-center space-x-3">
              <Badge variant="info">3 Most Recent</Badge>
              <Link
                to="/donations"
                className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline flex items-center"
              >
                View All
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>

          {recentDonations.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <svg className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 mx-auto text-gray-400 mb-3 sm:mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 mb-2">No Support Donations Yet</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
                Donations designated for your ministry support will appear here.
              </p>
              <p className="text-xs sm:text-sm text-gray-500">
                Continue building relationships with potential partners and sharing your vision!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 sm:-mx-5 md:-mx-6">
              <div className="inline-block min-w-full align-middle">
                <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Partner
                    </th>
                    <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="hidden sm:table-cell px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Method
                    </th>
                    <th className="hidden md:table-cell px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Campaign
                    </th>
                    <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentDonations.map((donation) => (
                    <tr key={donation.id} className="hover:bg-gray-50">
                      <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-900">
                        {formatDate(donation.donationDate)}
                      </td>
                      <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
                        <div className="text-xs sm:text-sm font-medium text-gray-900">
                          {donation.partner?.firstName} {donation.partner?.lastName}
                          {donation.partner?.organizationName && (
                            <div className="text-xs text-gray-500 mt-0.5">{donation.partner.organizationName}</div>
                          )}
                        </div>
                      </td>
                      <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <span className="text-xs sm:text-sm md:text-base font-semibold text-green-600">
                          {formatCurrency(donation.amount)}
                        </span>
                      </td>
                      <td className="hidden sm:table-cell px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500">
                        {donation.paymentMethod || 'N/A'}
                      </td>
                      <td className="hidden md:table-cell px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500">
                        {donation.campaign?.name || 'General Support'}
                      </td>
                      <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <Badge
                          variant={
                            donation.status === 'completed' ? 'success' :
                            donation.status === 'pending' ? 'warning' :
                            donation.status === 'failed' ? 'danger' : 'default'
                          }
                        >
                          {donation.status}
                        </Badge>
                      </td>
                      <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm">
                        <button
                          onClick={() => navigate(`/donations/${donation.id}`)}
                          className="text-indigo-600 hover:text-indigo-800 font-medium"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        </div>
      </Card>

      {/* Encouragement Section */}
      <Card>
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-l-4 border-purple-500 p-4 sm:p-5 md:p-6 rounded-lg">
          <div className="flex flex-col sm:flex-row items-start space-y-3 sm:space-y-0 sm:space-x-4">
            <div className="flex-shrink-0">
              <svg className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 mb-2">Your Ministry Matters</h3>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                Every donation here represents a partner who believes in your calling and mission. 
                They're not just supporting you financially—they're joining you in ministry. 
                Take time to thank them, update them on your impact, and pray for them regularly.
              </p>
              <p className="text-sm sm:text-base text-gray-700 mt-3 italic leading-relaxed">
                "And my God will supply every need of yours according to his riches in glory in Christ Jesus." 
                <span className="font-semibold"> - Philippians 4:19</span>
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Success/Error Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full animate-bounce-in">
            <div className="p-6 text-center">
              <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full mb-4 ${
                modalType === 'error' ? 'bg-red-100' : 'bg-green-100'
              }`}>
                {modalType === 'error' ? (
                  <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {modalType === 'error' ? 'Error' : 'Success!'}
              </h3>
              <p className="text-sm text-gray-600 mb-6">{successMessage}</p>
              <button
                onClick={() => setShowSuccessModal(false)}
                className={`w-full text-white px-4 py-2 rounded-lg transition-colors font-medium ${
                  modalType === 'error' ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-40">
          <div className="bg-white rounded-lg shadow-xl p-6 flex flex-col items-center">
            <LoadingSpinner size="lg" text="" />
            <p className="mt-4 text-gray-700 font-medium">Loading your support data...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
