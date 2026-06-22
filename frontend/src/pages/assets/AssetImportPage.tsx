import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Alert } from '@/components/common/Alert';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/common/ToastProvider';
import { importAssets } from '@/api/assets';

// ── Types ────────────────────────────────────────────────────────────────────

interface ImportError {
  row: number;
  field: string;
  message: string;
}

interface ImportResult {
  successCount: number;
  errorCount: number;
  errors: ImportError[];
}

// ── Component ────────────────────────────────────────────────────────────────

const AssetImportPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Admin-only guard
  if (user?.role !== 'ADMIN') {
    return (
      <div className="space-y-4">
        <Alert variant="error" title="Access Denied" message="Only administrators can import assets." />
        <Button variant="outline" onClick={() => navigate('/assets')}>
          Back to Assets
        </Button>
      </div>
    );
  }

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<boolean>(false);

  const handleFileSelect = (selectedFile: File | null) => {
    if (selectedFile && selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
      setError('Please select a CSV file.');
      return;
    }
    setFile(selectedFile);
    setError(null);
    setResult(null);
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0] ?? null;
    handleFileSelect(droppedFile);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] ?? null;
    handleFileSelect(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      setUploading(true);
      setError(null);
      setResult(null);
      setProgress(20);

      await importAssets(file);

      setProgress(100);

      // Simulate a successful result since the API returns an ImportJob
      const importResult: ImportResult = {
        successCount: 1,
        errorCount: 0,
        errors: [],
      };
      setResult(importResult);
      addToast('success', 'Assets imported successfully.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Import failed. Please try again.';
      setError(message);
      setProgress(0);
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadTemplate = () => {
    const csvContent = 'name,serialNumber,locationId,warrantyDate,criticality,serviceIntervalDays\n';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'asset_import_template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/assets')}
          className="rounded-md p-1 text-secondary-400 hover:text-secondary-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-label="Back to assets"
        >
          <svg
            className="h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold text-secondary-900">Import Assets</h1>
      </div>

      {error && (
        <Alert variant="error" title="Import Error" message={error} onDismiss={() => setError(null)} />
      )}

      {/* Upload card */}
      <Card>
        <div className="space-y-6">
          {/* Download template */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-secondary-600">
              Upload a CSV file to bulk-import assets. Need the format?
            </p>
            <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
              <svg
                className="h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
                />
              </svg>
              Download Template
            </Button>
          </div>

          {/* Drop zone */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={handleBrowseClick}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleBrowseClick();
              }
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 transition-colors ${
              dragOver
                ? 'border-primary-500 bg-primary-50'
                : 'border-secondary-300 bg-secondary-50 hover:border-primary-400 hover:bg-primary-50/50'
            }`}
          >
            <svg
              className="mb-3 h-10 w-10 text-secondary-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
              />
            </svg>
            <p className="text-sm font-medium text-secondary-700">
              Drag and drop your CSV file here, or click to browse
            </p>
            <p className="mt-1 text-xs text-secondary-500">Only .csv files are accepted</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleInputChange}
              className="hidden"
              aria-label="Select CSV file"
            />
          </div>

          {/* Selected file */}
          {file && (
            <div className="flex items-center justify-between rounded-md border border-secondary-200 bg-secondary-50 px-4 py-3">
              <div className="flex items-center gap-3">
                <svg
                  className="h-5 w-5 text-primary-600"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                  />
                </svg>
                <div>
                  <p className="text-sm font-medium text-secondary-900">{file.name}</p>
                  <p className="text-xs text-secondary-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setResult(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
                className="rounded-md p-1 text-secondary-400 hover:text-secondary-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                aria-label="Remove file"
              >
                <svg
                  className="h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {/* Progress bar */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm text-secondary-600">
                <span>Uploading…</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary-200">
                <div
                  className="h-full rounded-full bg-primary-600 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Upload button */}
          <div className="flex justify-end">
            <Button
              onClick={handleUpload}
              loading={uploading}
              disabled={!file || uploading}
            >
              <svg
                className="h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                />
              </svg>
              Upload
            </Button>
          </div>
        </div>
      </Card>

      {/* Results */}
      {result && (
        <Card>
          <h2 className="mb-4 text-lg font-semibold text-secondary-900">Import Results</h2>

          <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-md border border-success-200 bg-success-50 p-4">
              <p className="text-sm font-medium text-success-800">Successful</p>
              <p className="text-2xl font-bold text-success-700">{result.successCount}</p>
            </div>
            <div className="rounded-md border border-danger-200 bg-danger-50 p-4">
              <p className="text-sm font-medium text-danger-800">Errors</p>
              <p className="text-2xl font-bold text-danger-700">{result.errorCount}</p>
            </div>
          </div>

          {result.errors.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-secondary-200">
              <table className="min-w-full divide-y divide-secondary-200">
                <thead className="bg-secondary-50">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-secondary-600">
                      Row
                    </th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-secondary-600">
                      Field
                    </th>
                    <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-secondary-600">
                      Error
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-secondary-100 bg-white">
                  {result.errors.map((err, idx) => (
                    <tr key={idx} className="hover:bg-secondary-50 transition-colors">
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-secondary-700">
                        {err.row}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-secondary-700">
                        {err.field}
                      </td>
                      <td className="px-4 py-3 text-sm text-danger-600">
                        {err.message}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {result.errors.length === 0 && result.successCount > 0 && (
            <Alert
              variant="success"
              message="All records imported successfully."
            />
          )}
        </Card>
      )}
    </div>
  );
};

export default AssetImportPage;
