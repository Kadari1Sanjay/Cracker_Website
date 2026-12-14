import React, { useState } from 'react';
import { Product, Category, SoundLevel } from '../../types';
import {
  addProduct,
  updateProduct,
  deleteProduct,
  seedInitialProducts,
  uploadProductImageToStorage,
  updateProductImageOnly,
  removeProductImage,
} from '../../services/storeService';
import { INITIAL_CATEGORIES } from '../../data/initialCatalog';
import { validateImageFile } from '../../utils/imageOptimizer';
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Star,
  Search,
  Upload,
  RefreshCw,
  X,
  Check,
  AlertCircle,
  Image as ImageIcon,
  Camera,
  RotateCcw,
  Loader2,
  ExternalLink,
} from 'lucide-react';

interface AdminProductsProps {
  products: Product[];
  onRefreshProducts: () => void;
}

export const AdminProducts: React.FC<AdminProductsProps> = ({
  products,
  onRefreshProducts,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Dedicated "Change Image" Modal State
  const [imageModalProduct, setImageModalProduct] = useState<Product | null>(null);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    percent: number;
    stage: string;
    stats?: { originalSize: string; optimizedSize: string };
  } | null>(null);
  const [selectedImageStats, setSelectedImageStats] = useState<{
    name: string;
    size: string;
  } | null>(null);

  // Form states for Full Add / Edit Modal
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('ground-chakkars');
  const [price, setPrice] = useState<number>(100);
  const [originalPrice, setOriginalPrice] = useState<number>(150);
  const [unit, setUnit] = useState<string>('Box');
  const [stock, setStock] = useState<number>(30);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [soundLevel, setSoundLevel] = useState<SoundLevel>('Sparkle Only');
  const [greenCrackerCertified, setGreenCrackerCertified] = useState<boolean>(true);
  const [safetyDistance, setSafetyDistance] = useState<string>('5 meters');
  const [isActive, setIsActive] = useState<boolean>(true);
  const [isFeatured, setIsFeatured] = useState<boolean>(false);

  // Open "Change Image" modal
  const openChangeImageModal = (product: Product) => {
    setImageModalProduct(product);
    setNewImageFile(null);
    setPreviewUrl(product.imageUrl);
    setImageUrlInput(product.imageUrl);
    setErrorMessage('');
    setUploadProgress(null);
    setSelectedImageStats(null);
  };

  const closeChangeImageModal = () => {
    setImageModalProduct(null);
    setNewImageFile(null);
    setPreviewUrl('');
    setImageUrlInput('');
    setUploadingImage(false);
    setUploadProgress(null);
    setSelectedImageStats(null);
  };

  // Handle local file selection for image replacement with immediate validation
  const handleImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Please select a valid image file.');
      return;
    }

    setErrorMessage('');
    setNewImageFile(file);

    const formatSize = (bytes: number) => {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    setSelectedImageStats({
      name: file.name,
      size: formatSize(file.size),
    });

    // Create local object URL for preview
    const localUrl = URL.createObjectURL(file);
    setPreviewUrl(localUrl);
  };

  // Save new image (upload and persist to Firestore)
  const handleSaveImageOnly = async () => {
    if (!imageModalProduct) return;
    setUploadingImage(true);
    setErrorMessage('');
    setUploadProgress({ percent: 15, stage: 'Starting image processing...' });

    try {
      let finalUrl = previewUrl;

      // 1. If user selected a file, optimize & upload
      if (newImageFile) {
        finalUrl = await uploadProductImageToStorage(
          imageModalProduct.id,
          newImageFile,
          (progress) => setUploadProgress(progress)
        );
      } else if (imageUrlInput.trim() && imageUrlInput !== imageModalProduct.imageUrl) {
        // 2. If user pasted a direct URL, validate safe scheme
        const trimmedUrl = imageUrlInput.trim();
        const isSafeImageUrl =
          trimmedUrl.startsWith('https://') ||
          trimmedUrl.startsWith('http://') ||
          trimmedUrl.startsWith('/') ||
          trimmedUrl.startsWith('data:image/');
        if (!isSafeImageUrl) {
          throw new Error('Please enter a valid http(s), relative (/), or image URL.');
        }
        finalUrl = trimmedUrl;
      }

      setUploadProgress({ percent: 85, stage: 'Updating product document in Firestore...' });

      // Update ONLY the product image in Firestore
      await updateProductImageOnly(imageModalProduct.id, finalUrl);

      setUploadProgress({ percent: 100, stage: 'Saved successfully!' });
      setMessage(`Product image updated successfully for "${imageModalProduct.name}"!`);

      // Refresh product list immediately so new image is displayed everywhere
      onRefreshProducts();

      // Close modal cleanly after brief visual confirmation
      setTimeout(() => {
        closeChangeImageModal();
        setTimeout(() => setMessage(''), 4000);
      }, 500);
    } catch (err: any) {
      console.error('Failed to update product image:', err);
      setErrorMessage(`Failed to update image: ${err.message || 'Error saving image'}`);
    } finally {
      setUploadingImage(false);
    }
  };

  // Reset or remove current image
  const handleResetImageToDefault = async () => {
    if (!imageModalProduct) return;
    setUploadingImage(true);
    setErrorMessage('');

    try {
      await removeProductImage(
        imageModalProduct.id,
        imageModalProduct.name,
        imageModalProduct.categoryId
      );

      setMessage(`Image reset to catalog default for "${imageModalProduct.name}"!`);
      closeChangeImageModal();
      onRefreshProducts();
      setTimeout(() => setMessage(''), 4000);
    } catch (err: any) {
      console.error('Failed to reset image:', err);
      setErrorMessage(`Failed to reset image: ${err.message}`);
    } finally {
      setUploadingImage(false);
    }
  };

  // Full Edit Modal functions
  const openAddModal = () => {
    setIsAddingNew(true);
    setEditingProduct(null);
    setName('');
    setDescription('');
    setCategoryId('ground-chakkars');
    setPrice(100);
    setOriginalPrice(150);
    setUnit('Box');
    setStock(30);
    setImageUrl('');
    setSoundLevel('Sparkle Only');
    setGreenCrackerCertified(true);
    setSafetyDistance('5 meters');
    setIsActive(true);
    setIsFeatured(false);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setIsAddingNew(false);
    setName(p.name);
    setDescription(p.description);
    setCategoryId(p.categoryId);
    setPrice(p.price);
    setOriginalPrice(p.originalPrice || Math.round(p.price * 1.25));
    setUnit(p.unit);
    setStock(p.stock);
    setImageUrl(p.imageUrl);
    setSoundLevel(p.soundLevel || 'Sparkle Only');
    setGreenCrackerCertified(!!p.greenCrackerCertified);
    setSafetyDistance(p.safetyDistance || '5 meters');
    setIsActive(p.isActive);
    setIsFeatured(!!p.isFeatured);
  };

  const closeModal = () => {
    setEditingProduct(null);
    setIsAddingNew(false);
  };

  const handleFullModalFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Please select a valid image file.');
      return;
    }

    setActionLoading(true);
    setErrorMessage('');
    try {
      const targetId = editingProduct ? editingProduct.id : `new-${Date.now()}`;
      const uploadedUrl = await uploadProductImageToStorage(targetId, file);
      setImageUrl(uploadedUrl);
      setMessage('Product image processed and attached successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      console.error('Error processing product image:', err);
      setErrorMessage(err.message || 'Error processing image');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setActionLoading(true);
    try {
      const categoryObj = INITIAL_CATEGORIES.find((c) => c.id === categoryId);
      const categoryName = categoryObj ? categoryObj.name : 'Crackers';

      const finalImage =
        imageUrl ||
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%231C1829"/><circle cx="50" cy="50" r="25" fill="%23F59E0B"/></svg>';

      if (isAddingNew) {
        await addProduct({
          name,
          description,
          categoryId,
          categoryName,
          price: Number(price),
          originalPrice: Number(originalPrice),
          unit,
          stock: Number(stock),
          imageUrl: finalImage,
          soundLevel,
          greenCrackerCertified,
          safetyDistance,
          isActive,
          isFeatured,
        });
        setMessage('Product added successfully!');
      } else if (editingProduct) {
        await updateProduct(editingProduct.id, {
          name,
          description,
          categoryId,
          categoryName,
          price: Number(price),
          originalPrice: Number(originalPrice),
          unit,
          stock: Number(stock),
          imageUrl: finalImage,
          soundLevel,
          greenCrackerCertified,
          safetyDistance,
          isActive,
          isFeatured,
        });
        setMessage('Product updated successfully!');
      }

      closeModal();
      onRefreshProducts();
      setTimeout(() => setMessage(''), 3000);
    } catch (e: any) {
      setErrorMessage(`Error saving product: ${e.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string, prodName: string) => {
    try {
      await deleteProduct(id);
      setMessage(`"${prodName}" removed from catalog.`);
      onRefreshProducts();
      setTimeout(() => setMessage(''), 3000);
    } catch (e: any) {
      setErrorMessage(e.message);
    }
  };

  const handleToggleActive = async (p: Product) => {
    try {
      await updateProduct(p.id, { isActive: !p.isActive });
      onRefreshProducts();
    } catch (e: any) {
      setErrorMessage(e.message);
    }
  };

  const handleToggleFeatured = async (p: Product) => {
    try {
      await updateProduct(p.id, { isFeatured: !p.isFeatured });
      onRefreshProducts();
    } catch (e: any) {
      setErrorMessage(e.message);
    }
  };

  const handleSeedCatalog = async () => {
    setActionLoading(true);
    try {
      await seedInitialProducts();
      onRefreshProducts();
      setMessage('All 55 products successfully synchronized with Firestore!');
      setTimeout(() => setMessage(''), 4000);
    } catch (e: any) {
      setErrorMessage(`Seed error: ${e.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (categoryFilter !== 'all' && p.categoryId !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!p.name.toLowerCase().includes(q) && !p.categoryName.toLowerCase().includes(q))
        return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {message && (
        <div className="bg-emerald-950/80 border border-emerald-500/50 rounded-xl p-3 text-xs text-emerald-200 flex items-center justify-between gap-2 shadow-lg animate-fadeIn">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage('')} className="text-emerald-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="bg-rose-950/80 border border-rose-500/50 rounded-xl p-3 text-xs text-rose-200 flex items-center justify-between gap-2 shadow-lg animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage('')} className="text-rose-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#14121D] p-4 rounded-2xl border border-white/10">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <input
              type="text"
              placeholder="Filter crackers by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#1C1829] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 pl-8 focus:border-[#F59E0B] focus:outline-hidden"
            />
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#1C1829] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-[#F59E0B] focus:outline-hidden cursor-pointer"
          >
            <option value="all">All Categories</option>
            {INITIAL_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={handleSeedCatalog}
            disabled={actionLoading}
            className="py-2 px-3 rounded-xl bg-[#1C1829] hover:bg-[#27223B] border border-white/10 text-xs font-semibold text-[#D8C3AD] flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Restore all 55 cracker items into Firestore"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Sync 55 Initial Crackers</span>
          </button>

          <button
            onClick={openAddModal}
            className="py-2 px-4 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-[#0B0A10] font-extrabold text-xs flex items-center gap-1.5 shadow-md hover:scale-105 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Cracker</span>
          </button>
        </div>
      </div>

      {/* Products Table with Dedicated "Change Image" Button */}
      <div className="bg-[#14121D] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0F0D18] text-[#857F9B] border-b border-white/10">
              <tr>
                <th className="py-3 px-4">Image</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Featured</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-center">Change Image</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredProducts.map((prod) => (
                <tr key={prod.id} className="hover:bg-[#1C1829]/50 transition-colors">
                  <td className="py-2.5 px-4">
                    <div className="relative group/thumb w-11 h-11 bg-[#0F0D18] rounded-lg border border-white/10 overflow-hidden flex items-center justify-center p-0.5">
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                      <button
                        onClick={() => openChangeImageModal(prod)}
                        className="absolute inset-0 bg-[#0B0A10]/80 opacity-0 group-hover/thumb:opacity-100 flex items-center justify-center transition-opacity"
                        title="Click to view & replace image"
                      >
                        <Camera className="w-3.5 h-3.5 text-[#F59E0B]" />
                      </button>
                    </div>
                  </td>
                  <td className="py-2.5 px-4 font-bold text-white">
                    {prod.name}
                  </td>
                  <td className="py-2.5 px-4 text-[#D8C3AD]">
                    {prod.categoryName}
                  </td>
                  <td className="py-2.5 px-4 font-bold text-[#FBBF24]">
                    ₹{prod.price}
                  </td>
                  <td className="py-2.5 px-4 text-[#857F9B]">
                    {prod.unit}
                  </td>
                  <td className="py-2.5 px-4">
                    <span
                      className={`font-semibold ${
                        prod.stock <= 0
                           ? 'text-rose-400 font-bold'
                          : prod.stock <= 5
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {prod.stock <= 0 ? '0 (Out of stock)' : prod.stock}
                    </span>
                  </td>
                  <td className="py-2.5 px-4">
                    <button
                      onClick={() => handleToggleFeatured(prod)}
                      className={`p-1 rounded-md cursor-pointer ${
                        prod.isFeatured ? 'text-amber-400' : 'text-gray-600'
                      }`}
                      title={prod.isFeatured ? 'Featured on homepage' : 'Not featured'}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  </td>
                  <td className="py-2.5 px-4">
                    <button
                      onClick={() => handleToggleActive(prod)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border cursor-pointer ${
                        prod.isActive
                          ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
                          : 'bg-gray-800 border-gray-600 text-gray-400'
                      }`}
                    >
                      {prod.isActive ? 'Active' : 'Hidden'}
                    </button>
                  </td>
                  <td className="py-2.5 px-4 text-center">
                    <button
                      onClick={() => openChangeImageModal(prod)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#241F35] hover:bg-[#F59E0B] text-amber-300 hover:text-[#0B0A10] border border-[#F59E0B]/30 hover:border-[#F59E0B] font-semibold text-[11px] transition-all shadow-xs cursor-pointer"
                      title="Upload new image or replace for this product"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Change Image</span>
                    </button>
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => openEditModal(prod)}
                        className="p-1.5 text-gray-400 hover:text-[#FBBF24] rounded-md hover:bg-[#1C1829] cursor-pointer"
                        title="Edit product info"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(prod.id, prod.name)}
                        className="p-1.5 text-gray-400 hover:text-rose-400 rounded-md hover:bg-[#1C1829] cursor-pointer"
                        title="Delete product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DEDICATED "CHANGE IMAGE" MODAL (Firebase Storage Integration)             */}
      {/* ========================================================================= */}
      {imageModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-lg bg-[#14121D] border border-[#F59E0B]/40 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/20 text-[#F59E0B]">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif-diwali text-lg font-bold text-white">
                    Change Product Image
                  </h3>
                  <p className="text-xs text-[#D8C3AD]">
                    {imageModalProduct.name} ({imageModalProduct.categoryName})
                  </p>
                </div>
              </div>
              <button
                onClick={closeChangeImageModal}
                disabled={uploadingImage}
                className="p-1.5 rounded-full bg-[#1C1829] text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current vs New Image Preview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Current Live Image */}
              <div className="bg-[#0F0D18] p-3.5 rounded-2xl border border-white/10 flex flex-col items-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Current Image
                </span>
                <div className="w-28 h-28 bg-[#1C1829] rounded-xl border border-white/10 p-2 flex items-center justify-center overflow-hidden">
                  <img
                    src={imageModalProduct.imageUrl}
                    alt="Current"
                    referrerPolicy="no-referrer"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <span className="text-[10px] text-gray-500 mt-2 truncate max-w-full text-center">
                  Live on Customer Website
                </span>
              </div>

              {/* New Selected Image Preview */}
              <div className="bg-[#0F0D18] p-3.5 rounded-2xl border border-[#F59E0B]/30 flex flex-col items-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-2">
                  New Preview
                </span>
                <div className="w-28 h-28 bg-[#1C1829] rounded-xl border border-amber-500/40 p-2 flex items-center justify-center overflow-hidden shadow-inner">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-gray-600" />
                  )}
                </div>
                <span className="text-[10px] text-amber-300 mt-2">
                  {newImageFile ? `${newImageFile.name.slice(0, 18)}...` : 'Ready to save'}
                </span>
              </div>
            </div>

            {/* Modal Error Alert */}
            {errorMessage && (
              <div className="bg-red-950/70 border border-red-500/40 text-red-200 px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span className="flex-1 font-medium">{errorMessage}</span>
              </div>
            )}

            {/* Active Upload & Processing Progress Bar */}
            {uploadingImage && uploadProgress && (
              <div className="bg-[#120F1D] p-3.5 rounded-2xl border border-amber-500/30 space-y-2 animate-pulse">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-amber-400 font-semibold flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                    <span>{uploadProgress.stage}</span>
                  </span>
                  <span className="text-amber-300 font-mono text-[11px] font-bold">
                    {uploadProgress.percent}%
                  </span>
                </div>
                <div className="w-full bg-[#1C1829] rounded-full h-2 overflow-hidden border border-white/5">
                  <div
                    className="bg-gradient-to-r from-[#F59E0B] to-[#EA580C] h-full transition-all duration-300 rounded-full"
                    style={{ width: `${uploadProgress.percent}%` }}
                  />
                </div>
                {uploadProgress.stats && (
                  <div className="text-[10px] text-gray-400 flex items-center justify-between pt-0.5">
                    <span>Original: {uploadProgress.stats.originalSize}</span>
                    <span className="text-emerald-400 font-medium">
                      Optimized for Spark: {uploadProgress.stats.optimizedSize}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Image Upload Input Options */}
            <div className="space-y-4 bg-[#1A1627] p-4 rounded-2xl border border-white/10">
              <div>
                <label className="block text-xs font-bold text-white mb-2">
                  Option 1: Upload Image File (From Computer)
                </label>
                <label className="flex flex-col sm:flex-row items-center justify-between gap-2 w-full py-3 px-4 rounded-xl border-2 border-dashed border-[#F59E0B]/40 hover:border-[#F59E0B] bg-[#120F1D] text-gray-300 hover:text-white text-xs font-medium cursor-pointer transition-colors">
                  <div className="flex items-center gap-2">
                    <Upload className="w-4 h-4 text-[#F59E0B] shrink-0" />
                    <span>Choose photo from computer (JPG, PNG, WEBP, SVG)</span>
                  </div>
                  {selectedImageStats ? (
                    <span className="text-[11px] bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-500/30 truncate max-w-[200px]">
                      {selectedImageStats.name} ({selectedImageStats.size})
                    </span>
                  ) : (
                    <span className="text-[10px] text-gray-400">Max 20MB</span>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileSelect}
                    disabled={uploadingImage}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-white mb-1.5">
                  Option 2: Direct Image URL or Web Link
                </label>
                <input
                  type="text"
                  placeholder="https://example.com/diwali-cracker.jpg"
                  value={imageUrlInput}
                  onChange={(e) => {
                    setImageUrlInput(e.target.value);
                    if (e.target.value.trim()) {
                      setPreviewUrl(e.target.value.trim());
                      setNewImageFile(null);
                      setSelectedImageStats(null);
                    }
                  }}
                  disabled={uploadingImage}
                  className="w-full bg-[#120F1D] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:border-[#F59E0B] focus:outline-hidden"
                />
              </div>

              {/* Informative Note */}
              <div className="text-[11px] text-[#A39CAE] bg-[#120F1D] p-2.5 rounded-xl border border-white/5 space-y-1">
                <p className="flex items-center gap-1.5 font-semibold text-white">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Free-Tier Optimized & Atomic</span>
                </p>
                <p>
                  Updates <strong>only the product image</strong> in Firestore. Product name, price, stock, and orders will remain completely untouched. Image is auto-compressed to crisp WebP format for instantaneous loading.
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetImageToDefault}
                disabled={uploadingImage}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                title="Reset this product image back to the realistic catalog default"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                <span>Reset to Default Image</span>
              </button>

              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={closeChangeImageModal}
                  disabled={uploadingImage}
                  className="px-4 py-2 rounded-xl bg-[#1C1829] hover:bg-[#27223B] text-gray-400 hover:text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSaveImageOnly}
                  disabled={uploadingImage || (!newImageFile && imageUrlInput === imageModalProduct.imageUrl)}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] hover:from-[#EA580C] hover:to-[#D97706] text-[#0B0A10] font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg transition-all disabled:opacity-50 cursor-pointer min-w-[140px]"
                >
                  {uploadingImage ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{uploadProgress?.stage ? `${uploadProgress.percent}%` : 'Saving...'}</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Save New Image</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FULL ADD / EDIT PRODUCT MODAL (For modifying name, price, stock, etc.)    */}
      {/* ========================================================================= */}
      {(isAddingNew || editingProduct) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-[#14121D] border border-[#F59E0B]/30 rounded-3xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-[#1C1829] text-gray-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif-diwali text-xl font-bold text-white border-b border-white/10 pb-3">
              {isAddingNew ? 'Add New Diwali Cracker' : `Edit: ${editingProduct?.name}`}
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#D8C3AD] font-semibold mb-1">
                    Cracker Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white focus:border-[#F59E0B] focus:outline-hidden"
                    placeholder="e.g. Ground Chakkar Deluxe"
                  />
                </div>

                <div>
                  <label className="block text-[#D8C3AD] font-semibold mb-1">
                    Category *
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white focus:border-[#F59E0B] focus:outline-hidden cursor-pointer"
                  >
                    {INITIAL_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[#D8C3AD] font-semibold mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block text-[#D8C3AD] font-semibold mb-1">Original Price (₹)</label>
                  <input
                    type="number"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(Number(e.target.value))}
                    className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block text-[#D8C3AD] font-semibold mb-1">Unit</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white"
                    placeholder="Box, Piece, Packet"
                  />
                </div>

                <div>
                  <label className="block text-[#D8C3AD] font-semibold mb-1">Stock Count *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[#D8C3AD] font-semibold mb-1">
                  Product Description & Effects
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#1C1829] border border-white/10 rounded-xl p-2.5 text-white"
                  placeholder="Describe sparkling colors, height, and effects..."
                />
              </div>

              {/* Image upload / URL */}
              <div className="bg-[#0F0D18] p-4 rounded-xl border border-white/10 space-y-3">
                <label className="block text-white font-semibold">
                  Product Image (Firebase Storage Upload or URL)
                </label>
                <div className="flex flex-col sm:flex-row gap-3 items-center">
                  <div className="w-16 h-16 bg-[#1C1829] rounded-lg border border-white/10 p-1 flex items-center justify-center shrink-0">
                    {imageUrl ? (
                      <img src={imageUrl} alt="preview" referrerPolicy="no-referrer" className="max-h-full max-w-full object-contain" />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-gray-500" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2 w-full">
                    <input
                      type="text"
                      placeholder="Paste Image URL or SVG data..."
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="w-full bg-[#1C1829] border border-white/10 rounded-lg p-2 text-white"
                    />
                    <label className="cursor-pointer inline-flex items-center gap-2 py-1.5 px-3 rounded-lg bg-[#27223B] text-gray-300 hover:text-white text-xs">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload to Firebase Storage</span>
                      <input type="file" accept="image/*" onChange={handleFullModalFileUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Badges & Safety metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#D8C3AD] font-semibold mb-1">Sound Level</label>
                  <select
                    value={soundLevel}
                    onChange={(e) => setSoundLevel(e.target.value as any)}
                    className="w-full bg-[#1C1829] border border-white/10 rounded-lg p-2 text-white cursor-pointer"
                  >
                    <option value="Sparkle Only">Sparkle Only</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#D8C3AD] font-semibold mb-1">Safety Distance</label>
                  <input
                    type="text"
                    value={safetyDistance}
                    onChange={(e) => setSafetyDistance(e.target.value)}
                    className="w-full bg-[#1C1829] border border-white/10 rounded-lg p-2 text-white"
                    placeholder="e.g. 5 meters"
                  />
                </div>

                <div className="flex flex-col justify-end space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={greenCrackerCertified}
                      onChange={(e) => setGreenCrackerCertified(e.target.checked)}
                      className="accent-[#F59E0B]"
                    />
                    <span className="text-[#D8C3AD]">Low Smoke Formula</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="accent-[#F59E0B]"
                    />
                    <span className="text-[#D8C3AD]">Featured on Home</span>
                  </label>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={closeModal}
                  className="py-2.5 px-4 rounded-xl bg-gray-800 text-gray-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-[#0B0A10] font-bold cursor-pointer"
                >
                  {actionLoading ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
