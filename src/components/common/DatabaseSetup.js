import { useState } from 'react';
import { CheckCircle, AlertCircle, Database, Storage, Shield, Wifi, WifiOff } from 'lucide-react';

const DatabaseSetup = () => {
  const [setupStatus, setSetupStatus] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkingConnection, setCheckingConnection] = useState(false);

  const checkConnection = async () => {
    setCheckingConnection(true);
    try {
      const response = await fetch('/api/test/supabase-connection-simple');
      const data = await response.json();
      setConnectionStatus(data);
    } catch (error) {
      console.error('Error checking connection:', error);
      setConnectionStatus({
        success: false,
        message: 'Error checking connection',
        error: error.message
      });
    } finally {
      setCheckingConnection(false);
    }
  };

  const checkDatabaseSetup = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/setup-database', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      setSetupStatus(data);
    } catch (error) {
      console.error('Error checking database setup:', error);
      setSetupStatus({
        success: false,
        message: 'Error checking database setup',
        error: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    return status ? (
      <CheckCircle className="h-5 w-5 text-green-500" />
    ) : (
      <AlertCircle className="h-5 w-5 text-red-500" />
    );
  };

  const getStatusText = (status) => {
    return status ? 'Ready' : 'Not Set Up';
  };

  const getStatusColor = (status) => {
    return status ? 'text-green-600' : 'text-red-600';
  };

  const getConnectionIcon = (status) => {
    return status ? (
      <Wifi className="h-5 w-5 text-green-500" />
    ) : (
      <WifiOff className="h-5 w-5 text-red-500" />
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center space-x-3 mb-6">
        <Database className="h-6 w-6 text-purple-600" />
        <h2 className="text-xl font-semibold text-gray-900">Database Setup</h2>
      </div>

      <div className="space-y-6">
        <p className="text-gray-600">
          This tool helps you set up the required database tables and storage buckets for StyleWise.
          First check your connection, then run the database setup check.
        </p>

        {/* Connection Test */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <Wifi className="h-5 w-5 mr-2" />
            Connection Test
          </h3>
          
          <button
            onClick={checkConnection}
            disabled={checkingConnection}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {checkingConnection ? 'Testing...' : 'Test Connection'}
          </button>

          {connectionStatus && (
            <div className={`p-4 rounded-lg border ${
              connectionStatus.success 
                ? 'border-green-200 bg-green-50' 
                : 'border-red-200 bg-red-50'
            }`}>
              <div className="flex items-center space-x-2 mb-2">
                {getConnectionIcon(connectionStatus.success)}
                <span className={`font-medium ${
                  connectionStatus.success ? 'text-green-800' : 'text-red-800'
                }`}>
                  {connectionStatus.message}
                </span>
              </div>
              
              {connectionStatus.recommendation && (
                <p className="text-sm text-gray-700 mt-2">
                  <strong>Recommendation:</strong> {connectionStatus.recommendation}
                </p>
              )}
              
              {!connectionStatus.success && connectionStatus.error && (
                <p className="text-sm text-red-700 mt-2">
                  <strong>Error:</strong> {connectionStatus.error}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Database Setup Check */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <Database className="h-5 w-5 mr-2" />
            Database Tables
          </h3>
          
          <button
            onClick={checkDatabaseSetup}
            disabled={loading || !connectionStatus?.success}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Checking...' : 'Check Database Setup'}
          </button>

          {!connectionStatus?.success && (
            <p className="text-sm text-amber-600">
              ⚠️ Please test your connection first before checking database setup.
            </p>
          )}

          {setupStatus && (
            <div className="space-y-6">
              {/* Table Status */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
                  <Database className="h-5 w-5 mr-2" />
                  Database Tables
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(setupStatus.tableStatus || {}).map(([table, status]) => (
                    <div
                      key={table}
                      className={`p-4 rounded-lg border ${
                        status ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700 capitalize">
                          {table.replace('_', ' ')}
                        </span>
                        {getStatusIcon(status)}
                      </div>
                      <span className={`text-sm font-medium ${getStatusColor(status)}`}>
                        {getStatusText(status)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Next Steps */}
              {setupStatus.nextSteps && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
                    <AlertCircle className="h-5 w-5 mr-2" />
                    Next Steps
                  </h3>
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <p className="text-amber-800 text-sm">
                      {setupStatus.nextSteps}
                    </p>
                  </div>
                </div>
              )}

              {/* SQL Commands */}
              {setupStatus.sqlCommands && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3 flex items-center">
                    <Database className="h-5 w-5 mr-2" />
                    SQL Commands to Run
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(setupStatus.sqlCommands).map(([table, sql]) => (
                      <div key={table} className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2 capitalize">
                          Create {table.replace('_', ' ')} table:
                        </h4>
                        <pre className="bg-gray-800 text-green-400 p-3 rounded text-sm overflow-x-auto">
                          <code>{sql}</code>
                        </pre>
                        <button
                          onClick={() => navigator.clipboard.writeText(sql)}
                          className="mt-2 text-sm text-purple-600 hover:text-purple-700"
                        >
                          Copy to clipboard
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DatabaseSetup;
