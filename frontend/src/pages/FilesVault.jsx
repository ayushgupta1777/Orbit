import { useState, useEffect, useRef, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import {
  UploadCloud, FileText, Image as ImageIcon, FileSpreadsheet,
  File, Download, Eye, Trash2, Search, Filter,
  HardDrive, FolderTree, CheckCircle, AlertTriangle, Loader2, X, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

const FilesVault = () => {
  const { user } = useContext(AuthContext);
  const [files, setFiles] = useState([]);
  const [stats, setStats] = useState({ totalFiles: 0, totalStorageMB: 0 });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Filters & Search
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [folderFilter, setFolderFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [uploadFolder, setUploadFolder] = useState('general');

  // Preview Modal
  const [previewFile, setPreviewFile] = useState(null);

  // Upload Selection
  const [selectedFiles, setSelectedFiles] = useState([]);
  const fileInputRef = useRef(null);

  const fetchFiles = async () => {
    setLoading(true);
    try {
      let url = `${API_URL}/files?limit=100`;
      if (categoryFilter !== 'all') url += `&category=${categoryFilter}`;
      if (folderFilter !== 'all') url += `&folder=${folderFilter}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const res = await axios.get(url);
      setFiles(res.data.data);
      if (res.data.stats) {
        setStats(res.data.stats);
      }
    } catch (error) {
      toast.error('Failed to load files');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [categoryFilter, folderFilter, search]);

  // File selection validation (Coach restriction: File types & size limit)
  const handleFileSelect = (e) => {
    const fileList = Array.from(e.target.files);
    if (!fileList.length) return;

    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.pdf', '.doc', '.docx', '.txt', '.xlsx', '.xls', '.csv'];
    const valid = [];

    for (const file of fileList) {
      const ext = '.' + file.name.split('.').pop().toLowerCase();
      if (!allowedExtensions.includes(ext)) {
        toast.error(`'${file.name}' is not an allowed file type.`);
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`'${file.name}' exceeds the 10MB maximum limit.`);
        continue;
      }
      valid.push(file);
    }

    setSelectedFiles(valid);
  };

  // Upload handler (supports single and multiple files)
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFiles.length) {
      toast.error('Please select files to upload');
      return;
    }

    setUploading(true);
    const data = new FormData();
    data.append('folder', uploadFolder);

    try {
      if (selectedFiles.length === 1) {
        data.append('file', selectedFiles[0]);
        await axios.post(`${API_URL}/files/upload-single`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success(`'${selectedFiles[0].name}' uploaded successfully!`);
      } else {
        selectedFiles.forEach(file => data.append('files', file));
        await axios.post(`${API_URL}/files/upload-multiple`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success(`${selectedFiles.length} files uploaded successfully!`);
      }

      setSelectedFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchFiles();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  // Delete file handler
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;
    try {
      await axios.delete(`${API_URL}/files/${id}`);
      toast.success('File deleted successfully');
      setFiles(prev => prev.filter(f => f._id !== id));
      fetchFiles();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete file');
    }
  };

  // Trigger download
  const handleDownload = (file) => {
    window.open(`http://localhost:5000/api/files/${file._id}/download`, '_blank');
  };

  // Render Icon according to Category
  const getFileIcon = (category) => {
    switch (category) {
      case 'image':
        return <ImageIcon size={24} className="text-accent-primary" />;
      case 'document':
        return <FileText size={24} className="text-info" />;
      case 'spreadsheet':
        return <FileSpreadsheet size={24} className="text-success" />;
      default:
        return <File size={24} className="text-muted" />;
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <span className="badge bg-info/20 text-info border border-info/30">User Storage Isolated</span>
            <h1 className="text-3xl font-bold">Secure <span className="text-gradient">File Vault</span></h1>
          </div>
          <p className="text-muted mt-1">Upload, organize, preview, and download files stored in your isolated user directory.</p>
        </div>

        <button onClick={fetchFiles} className="btn btn-outline flex items-center gap-2">
          <RefreshCw size={16} className={loading ? 'spinner' : ''} /> Refresh
        </button>
      </div>

      {/* Storage & Folder Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass-panel card flex items-center gap-4">
          <div className="p-3 bg-primary/10 text-accent-primary rounded-xl border border-primary/20">
            <HardDrive size={28} />
          </div>
          <div>
            <div className="text-sm text-muted">Total Vault Storage</div>
            <div className="text-2xl font-bold">{stats.totalStorageMB} MB <span className="text-xs text-muted font-normal">/ 100 MB</span></div>
          </div>
        </div>

        <div className="glass-panel card flex items-center gap-4">
          <div className="p-3 bg-info/10 text-info rounded-xl border border-info/20">
            <FolderTree size={28} />
          </div>
          <div>
            <div className="text-sm text-muted">User Isolated Directory</div>
            <div className="text-xs font-mono text-white bg-white/5 px-2 py-1 rounded mt-1 truncate max-w-xs">
              uploads/{user ? user._id : 'user'}/
            </div>
          </div>
        </div>

        <div className="glass-panel card flex items-center gap-4">
          <div className="p-3 bg-success/10 text-success rounded-xl border border-success/20">
            <CheckCircle size={28} />
          </div>
          <div>
            <div className="text-sm text-muted">Total Files Uploaded</div>
            <div className="text-2xl font-bold">{stats.totalFiles} items</div>
          </div>
        </div>
      </div>

      {/* Upload Box */}
      <div className="glass-panel card p-6 rounded-2xl border border-white/10 mb-8">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <UploadCloud size={20} className="text-accent-primary" /> Upload Single or Multiple Files
        </h2>

        <form onSubmit={handleUpload} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="dropzone block">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.webp,.gif,.svg,.pdf,.doc,.docx,.txt,.xlsx,.xls,.csv"
                  className="hidden"
                  onChange={handleFileSelect}
                />
                <UploadCloud size={36} className="mx-auto text-accent-primary mb-2" />
                <span className="font-semibold block text-sm">
                  {selectedFiles.length > 0 ? `${selectedFiles.length} file(s) selected` : 'Click or Drag & Drop Multiple Files'}
                </span>
                <span className="text-xs text-muted block mt-1">
                  Supports Images (PNG/JPG/WEBP), Documents (PDF/DOCX/TXT), Spreadsheets (XLSX/CSV) — Max 10MB per file
                </span>
              </label>
            </div>

            <div className="flex flex-col justify-between bg-white/5 p-4 rounded-xl border border-white/10">
              <div>
                <label className="input-label mb-2 block">Target Folder</label>
                <select
                  className="input-field select-field py-2 text-sm"
                  value={uploadFolder}
                  onChange={(e) => setUploadFolder(e.target.value)}
                >
                  <option value="general">general</option>
                  <option value="documents">documents</option>
                  <option value="products">products</option>
                  <option value="spreadsheets">spreadsheets</option>
                </select>
                <div className="text-xs text-muted mt-2">
                  Files will be isolated into <code>/uploads/{user ? user._id : 'user'}/{uploadFolder}/</code>
                </div>
              </div>

              <button
                type="submit"
                disabled={uploading || selectedFiles.length === 0}
                className="btn btn-primary w-full mt-4 flex items-center justify-center gap-2"
              >
                {uploading ? <Loader2 className="spinner" size={18} /> : <><UploadCloud size={18} /> Upload Now</>}
              </button>
            </div>
          </div>

          {/* Selected files preview tags */}
          {selectedFiles.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {selectedFiles.map((file, i) => (
                <div key={i} className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg text-xs">
                  <span className="font-medium text-white truncate max-w-[150px]">{file.name}</span>
                  <span className="text-muted">({(file.size / 1024).toFixed(0)} KB)</span>
                </div>
              ))}
            </div>
          )}
        </form>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel p-4 rounded-xl border border-white/10 mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {['all', 'image', 'document', 'spreadsheet', 'other'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`pill-tab capitalize ${categoryFilter === cat ? 'pill-tab-active' : 'pill-tab-inactive'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="search-wrapper py-1.5 px-3 text-sm w-full md:w-60">
            <Search size={16} className="text-muted" />
            <input
              type="text"
              placeholder="Search files..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="input-field select-field py-1.5 px-3 text-xs w-36"
            value={folderFilter}
            onChange={(e) => setFolderFilter(e.target.value)}
          >
            <option value="all">All Folders</option>
            <option value="general">general</option>
            <option value="documents">documents</option>
            <option value="products">products</option>
            <option value="spreadsheets">spreadsheets</option>
          </select>
        </div>
      </div>

      {/* Files Grid / List */}
      {loading ? (
        <div className="py-20 text-center">
          <Loader2 className="spinner mx-auto mb-2" size={32} />
          <p className="text-muted">Loading vault contents...</p>
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-20 text-muted glass-panel max-w-xl mx-auto rounded-2xl">
          <File size={48} className="mx-auto mb-3 opacity-40" />
          <h3 className="text-lg font-semibold text-white mb-1">No files found</h3>
          <p className="text-sm">Upload files or documents to see them here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {files.map((file) => (
            <div key={file._id} className="glass-panel card flex flex-col justify-between p-4 rounded-xl border border-white/10">
              <div>
                {/* Visual Thumbnail or Icon */}
                <div className="h-32 rounded-lg bg-black/40 border border-white/10 flex items-center justify-center overflow-hidden mb-3">
                  {file.category === 'image' ? (
                    <img
                      src={`http://localhost:5000/api/files/${file._id}/preview`}
                      alt={file.originalName}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-muted">
                      {getFileIcon(file.category)}
                      <span className="text-xs uppercase font-semibold">{file.category}</span>
                    </div>
                  )}
                </div>

                <div className="font-semibold text-sm text-white truncate mb-1" title={file.originalName}>
                  {file.originalName}
                </div>

                <div className="flex justify-between text-xs text-muted mb-2">
                  <span>{(file.size / 1024).toFixed(1)} KB</span>
                  <span className="font-mono text-[11px] bg-white/5 px-1.5 py-0.5 rounded">/{file.folder}</span>
                </div>
              </div>

              {/* Action Buttons: Preview & Download */}
              <div className="flex items-center justify-between pt-3 border-t border-white/10 mt-2">
                <div className="flex gap-2">
                  <button
                    onClick={() => setPreviewFile(file)}
                    className="btn btn-outline p-1.5 text-xs flex items-center gap-1"
                    title="Preview file inline"
                  >
                    <Eye size={14} /> Preview
                  </button>
                  <button
                    onClick={() => handleDownload(file)}
                    className="btn btn-outline p-1.5 text-xs flex items-center gap-1"
                    title="Download file"
                  >
                    <Download size={14} />
                  </button>
                </div>

                <button
                  onClick={() => handleDelete(file._id)}
                  className="btn-icon text-muted hover:text-danger p-1"
                  title="Delete file"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewFile && (
        <div className="modal-overlay" onClick={() => setPreviewFile(null)}>
          <div
            className="modal-content-lg glass-panel card p-6 rounded-2xl border border-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/10">
              <div className="flex items-center gap-3">
                {getFileIcon(previewFile.category)}
                <div>
                  <h3 className="text-lg font-bold text-white truncate max-w-md">{previewFile.originalName}</h3>
                  <div className="text-xs text-muted">
                    {(previewFile.size / 1024).toFixed(1)} KB • {previewFile.mimeType} • Uploaded on {new Date(previewFile.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownload(previewFile)}
                  className="btn btn-primary p-2 text-xs flex items-center gap-1"
                >
                  <Download size={16} /> Download
                </button>
                <button onClick={() => setPreviewFile(null)} className="btn-icon text-muted">
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Preview Frame */}
            <div className="min-h-[300px] max-h-[500px] flex items-center justify-center bg-black/60 rounded-xl overflow-hidden border border-white/10 p-2">
              {previewFile.category === 'image' ? (
                <img
                  src={`http://localhost:5000/api/files/${previewFile._id}/preview`}
                  alt={previewFile.originalName}
                  className="max-h-[480px] max-w-full object-contain rounded"
                />
              ) : previewFile.mimeType === 'application/pdf' ? (
                <iframe
                  src={`http://localhost:5000/api/files/${previewFile._id}/preview`}
                  title={previewFile.originalName}
                  className="w-full h-[480px] border-none rounded"
                />
              ) : (
                <div className="text-center p-8">
                  {getFileIcon(previewFile.category)}
                  <h4 className="text-base font-semibold mt-3 mb-1">Direct preview not available for this format</h4>
                  <p className="text-xs text-muted mb-4">Click download to view the full file on your device.</p>
                  <button onClick={() => handleDownload(previewFile)} className="btn btn-outline mx-auto flex items-center gap-2">
                    <Download size={16} /> Download {previewFile.originalName}
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 text-xs text-muted flex justify-between">
              <span>Disk Location: <code>{previewFile.path}</code></span>
              <span>Category: <strong className="text-white uppercase">{previewFile.category}</strong></span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilesVault;
