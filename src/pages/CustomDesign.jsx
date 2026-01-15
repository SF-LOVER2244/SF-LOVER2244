import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const CustomDesign = () => {
    const { user } = useAuth();
    const [description, setDescription] = useState('');
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const [previewUrl, setPreviewUrl] = useState(null);
    const [dpiInfo, setDpiInfo] = useState(null);

    const checkImageDPI = (file) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const arrayBuffer = e.target.result;
                const view = new DataView(arrayBuffer);

                try {
                    // Check for JPEG
                    if (view.getUint16(0) === 0xFFD8) {
                        let offset = 2;
                        while (offset < view.byteLength) {
                            const marker = view.getUint16(offset);
                            offset += 2;

                            if (marker === 0xFFE0) { // APP0 (JFIF)
                                const length = view.getUint16(offset);
                                offset += 2;

                                // Skip identifier
                                offset += 5;

                                const units = view.getUint8(offset);
                                offset += 1;

                                const xDensity = view.getUint16(offset);
                                offset += 2;
                                const yDensity = view.getUint16(offset);

                                let dpi = xDensity;
                                if (units === 1) { // DPI
                                    dpi = xDensity;
                                } else if (units === 2) { // DPCM (dots per cm)
                                    dpi = Math.round(xDensity * 2.54);
                                }

                                resolve({ dpi, detected: true });
                                return;
                            } else {
                                const length = view.getUint16(offset);
                                offset += length;
                            }
                        }
                    }

                    // Check for PNG
                    if (view.getUint32(0) === 0x89504E47) {
                        let offset = 8;
                        while (offset < view.byteLength) {
                            const length = view.getUint32(offset);
                            offset += 4;
                            const chunkType = String.fromCharCode(
                                view.getUint8(offset),
                                view.getUint8(offset + 1),
                                view.getUint8(offset + 2),
                                view.getUint8(offset + 3)
                            );
                            offset += 4;

                            if (chunkType === 'pHYs') {
                                const pixelsPerUnitX = view.getUint32(offset);
                                const pixelsPerUnitY = view.getUint32(offset + 4);
                                const unit = view.getUint8(offset + 8);

                                if (unit === 1) { // Meter
                                    const dpi = Math.round(pixelsPerUnitX / 39.3701);
                                    resolve({ dpi, detected: true });
                                    return;
                                }
                            }

                            offset += length + 4; // Skip chunk data and CRC
                        }
                    }
                } catch (error) {
                    console.error('Error reading DPI:', error);
                }

                // Could not detect DPI
                resolve({ dpi: null, detected: false });
            };
            reader.readAsArrayBuffer(file);
        });
    };

    const handleFileChange = async (e) => {
        if (e.target.files[0]) {
            const selectedFile = e.target.files[0];
            setFile(selectedFile);
            setPreviewUrl(URL.createObjectURL(selectedFile));

            // Check DPI
            const dpiResult = await checkImageDPI(selectedFile);
            setDpiInfo(dpiResult);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate DPI if image is uploaded
        if (file && dpiInfo?.detected && dpiInfo.dpi < 300) {
            alert(`Image DPI is too low (${dpiInfo.dpi} DPI). Please upload an image with at least 300 DPI for print quality.`);
            return;
        }

        setLoading(true);

        try {
            let imageData = '';

            // Convert image to base64 instead of uploading to Storage
            if (file) {
                imageData = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result);
                    reader.onerror = reject;
                    reader.readAsDataURL(file);
                });
            }

            await addDoc(collection(db, 'custom_designs'), {
                userId: user?.uid || 'guest',
                userEmail: user?.email || 'N/A',
                description,
                imageData, // Store base64 image directly in Firestore
                fileName: file?.name || '',
                status: 'submitted',
                createdAt: serverTimestamp()
            });

            setSuccess(true);
            setDescription('');
            setFile(null);
            setPreviewUrl(null);
        } catch (error) {
            console.error("Error submitting design:", error);
            alert(`Failed to submit design: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen pt-24 px-4 flex items-center justify-center bg-gray-50">
                <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                        <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Design Submitted!</h2>
                    <p className="text-gray-600 mb-6">We've received your custom design request. We'll be in touch via email shortly.</p>
                    <button
                        onClick={() => setSuccess(false)}
                        className="text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                        Submit another design
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 px-4 sm:px-6 lg:px-8 bg-gray-50">
            <div className="max-w-3xl mx-auto">
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <div className="px-6 py-8">
                        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Custom Design Request</h1>
                        <p className="text-gray-600 mb-8">
                            Have a unique idea for a t-shirt? Describe it below or upload your artwork, and we'll bring it to life.
                        </p>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Description</label>
                                <div className="mt-1">
                                    <textarea
                                        rows={4}
                                        required
                                        className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                        placeholder="Describe your design idea... (e.g. 'A space cat riding a pizza in neon colors')"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Upload Artwork (Optional)</label>
                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                                    <div className="space-y-1 text-center">
                                        <svg
                                            className="mx-auto h-12 w-12 text-gray-400"
                                            stroke="currentColor"
                                            fill="none"
                                            viewBox="0 0 48 48"
                                            aria-hidden="true"
                                        >
                                            <path
                                                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                                                strokeWidth={2}
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                        <div className="flex text-sm text-gray-600">
                                            <label
                                                htmlFor="file-upload"
                                                className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                                            >
                                                <span>Upload a file</span>
                                                <input
                                                    id="file-upload"
                                                    name="file-upload"
                                                    type="file"
                                                    className="sr-only"
                                                    onChange={handleFileChange}
                                                    accept="image/*"
                                                />
                                            </label>
                                            <p className="pl-1">or drag and drop</p>
                                        </div>

                                        {previewUrl && (
                                            <div className="mt-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">Preview</label>
                                                <div className="relative rounded-lg overflow-hidden border border-gray-200">
                                                    <img src={previewUrl} alt="Design preview" className="w-full h-64 object-cover" />
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setFile(null);
                                                            setPreviewUrl(null);
                                                            setDpiInfo(null);
                                                        }}
                                                        className="absolute top-3 right-3 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-all shadow-lg hover:shadow-xl hover:scale-110"
                                                        title="Remove image"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                                                        </svg>
                                                    </button>
                                                </div>

                                                {/* DPI Information */}
                                                {dpiInfo && (
                                                    <div className={`mt-3 p-3 rounded-lg ${dpiInfo.detected
                                                        ? dpiInfo.dpi >= 300
                                                            ? 'bg-green-50 border border-green-200'
                                                            : 'bg-red-50 border border-red-200'
                                                        : 'bg-yellow-50 border border-yellow-200'
                                                        }`}>
                                                        <div className="flex items-center gap-2">
                                                            {dpiInfo.detected ? (
                                                                dpiInfo.dpi >= 300 ? (
                                                                    <>
                                                                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                        </svg>
                                                                        <span className="text-sm font-semibold text-green-800">
                                                                            Print Quality: {dpiInfo.dpi} DPI ✓
                                                                        </span>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                        </svg>
                                                                        <span className="text-sm font-semibold text-red-800">
                                                                            Low Quality: {dpiInfo.dpi} DPI (Need 300+ DPI)
                                                                        </span>
                                                                    </>
                                                                )
                                                            ) : (
                                                                <>
                                                                    <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                    </svg>
                                                                    <span className="text-sm font-semibold text-yellow-800">
                                                                        DPI info not found in image metadata
                                                                    </span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        <p className="text-xs text-gray-500">{file ? file.name : "PNG, JPG, GIF up to 10MB"}</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
                                >
                                    {loading ? 'Submitting...' : 'Send Request'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomDesign;
