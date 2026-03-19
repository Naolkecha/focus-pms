const SuccessModal = ({ show, message, onClose, type = 'success' }) => {
  if (!show) return null;

  const config = {
    success: {
      bgColor: 'bg-green-100',
      iconColor: 'text-green-600',
      buttonColor: 'bg-green-600 hover:bg-green-700',
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ),
      title: 'Success!'
    },
    error: {
      bgColor: 'bg-red-100',
      iconColor: 'text-red-600',
      buttonColor: 'bg-red-600 hover:bg-red-700',
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      ),
      title: 'Error'
    },
    info: {
      bgColor: 'bg-blue-100',
      iconColor: 'text-blue-600',
      buttonColor: 'bg-blue-600 hover:bg-blue-700',
      icon: (
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: 'Information'
    }
  };

  const currentConfig = config[type] || config.success;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full animate-bounce-in">
        <div className="p-6 text-center">
          <div className={`mx-auto flex items-center justify-center h-12 w-12 sm:h-14 sm:w-14 rounded-full ${currentConfig.bgColor} mb-4`}>
            <div className={currentConfig.iconColor}>
              {currentConfig.icon}
            </div>
          </div>
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">{currentConfig.title}</h3>
          <p className="text-sm sm:text-base text-gray-600 mb-6">{message}</p>
          <button
            onClick={onClose}
            className={`w-full ${currentConfig.buttonColor} text-white px-4 py-2 sm:py-3 rounded-lg transition-colors font-medium text-sm sm:text-base`}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;
