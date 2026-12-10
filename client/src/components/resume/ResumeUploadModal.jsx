import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { FileUp, CheckCircle, AlertCircle, FileText } from 'lucide-react';

export function ResumeUploadModal({ isOpen, onClose, onUploadSuccess }) {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFileError('');

    if (!selectedFile) return;

    // Validate MIME type & file extension (PDF strictly per PRD Rule 19)
    if (selectedFile.type !== 'application/pdf' && !selectedFile.name.endsWith('.pdf')) {
      setFileError('Only PDF files are supported. Please select a .pdf document.');
      setFile(null);
      return;
    }

    // Validate size (max 5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      setFileError('File size exceeds 5MB limit. Please upload a smaller PDF.');
      setFile(null);
      return;
    }

    setFile(selectedFile);
    if (!title) {
      // Auto-populate title without .pdf extension
      setTitle(selectedFile.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setFileError('Please select a PDF resume file.');
      return;
    }

    setUploading(true);
    setFileError('');

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await onUploadSuccess({
          name: title || file.name.replace(/\.[^/.]+$/, ''),
          fileData: reader.result,
          fileName: file.name
        });
        resetAndClose();
      } catch (err) {
        setFileError(err.message || 'Failed to upload and analyze resume');
      } finally {
        setUploading(false);
      }
    };
    reader.onerror = () => {
      setFileError('Failed to read file buffer from browser.');
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const resetAndClose = () => {
    setTitle('');
    setFile(null);
    setFileError('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={resetAndClose}
      title="Upload Master Resume"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {fileError && (
          <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-caption flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{fileError}</span>
          </div>
        )}

        <div>
          <label className="block font-body-medium text-body-medium text-text-primary mb-1.5 font-medium">
            Resume Version Name
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Senior Frontend Engineer (2026)"
            className="w-full h-11 px-4 rounded-2xl bg-surface-container-low border border-border-subtle text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block font-body-medium text-body-medium text-text-primary mb-1.5 font-medium">
            Upload PDF Document
          </label>
          <div className="border-2 border-dashed border-border-subtle hover:border-primary/50 rounded-3xl p-6 text-center bg-surface-container-low transition-colors cursor-pointer relative">
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
            {file ? (
              <div className="flex items-center justify-center space-x-3 text-success-green">
                <FileText className="w-8 h-8" />
                <div className="text-left">
                  <p className="font-title-sm text-body-medium font-bold text-text-primary">{file.name}</p>
                  <p className="font-caption text-caption text-text-secondary">{(file.size / 1024).toFixed(1)} KB • PDF</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center text-text-secondary">
                  <FileUp className="w-6 h-6" />
                </div>
                <p className="font-title-sm text-body-medium font-semibold text-text-primary">
                  Click or drag PDF resume here
                </p>
                <p className="font-caption text-caption text-text-secondary">
                  Supported format: PDF only (max 5MB)
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 flex items-center justify-end space-x-3 border-t border-border-subtle">
          <Button type="button" variant="secondary" size="md" onClick={resetAndClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md" loading={uploading} disabled={!file}>
            Upload & Analyze
          </Button>
        </div>
      </form>
    </Modal>
  );
}
