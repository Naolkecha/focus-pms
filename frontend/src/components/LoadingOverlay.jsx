import LoadingSpinner from './LoadingSpinner';

const LoadingOverlay = ({ show, message = 'Loading...' }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-40">
      <div className="bg-white rounded-lg shadow-xl p-6 sm:p-8 flex flex-col items-center max-w-sm mx-4">
        <LoadingSpinner size="large" />
        <p className="mt-4 text-gray-700 font-medium text-sm sm:text-base text-center">{message}</p>
      </div>
    </div>
  );
};

export default LoadingOverlay;
