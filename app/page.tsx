'use client';

import { useState } from 'react';

export default function ImageProcessingApp() {
  const [original1, setOriginal1] = useState<string | null>(null);
  const [original2, setOriginal2] = useState<string | null>(null);
  const [processed, setProcessed] = useState<string | null>(null);
  const [operationName, setOperationName] = useState('');
  const [threshold, setThreshold] = useState(128);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUpload1 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setOriginal1(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleUpload2 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setOriginal2(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const processImage = async (operation: string) => {
    const fileInput1 = document.querySelector('#file1') as HTMLInputElement;
    const fileInput2 = document.querySelector('#file2') as HTMLInputElement;

    const file1 = fileInput1?.files?.[0];
    const file2 = fileInput2?.files?.[0];

    if (!file1) {
      alert("Upload Gambar 1 terlebih dahulu!");
      return;
    }

    setIsProcessing(true);
    setOperationName(operation);

    const formData = new FormData();
    formData.append('image1', file1);
    if (file2) formData.append('image2', file2);
    formData.append('operation', operation);
    formData.append('threshold', threshold.toString());

    try {
      const res = await fetch('/api/process', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setProcessed(data.image);
      } else {
        alert(data.error);
      }
    } catch (error) {
      alert("Terjadi kesalahan saat memproses gambar");
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadImage = () => {
    if (!processed) return;
    const link = document.createElement('a');
    link.href = processed;
    link.download = `hasil-${operationName}.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-blue-800">
          🖼️ Pengolahan Citra Digital - Full Fitur
        </h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Gambar 1 */}
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Gambar 1 (Utama)</h2>
            <input id="file1" type="file" accept="image/*" onChange={handleUpload1} className="mb-4" />
            {original1 && <img src={original1} className="max-h-80 mx-auto rounded-lg" />}
          </div>

          {/* Gambar 2 */}
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Gambar 2 (untuk Aritmatika & Logika)</h2>
            <input id="file2" type="file" accept="image/*" onChange={handleUpload2} className="mb-4" />
            {original2 && <img src={original2} className="max-h-80 mx-auto rounded-lg" />}
          </div>

          {/* Hasil */}
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <h2 className="text-xl font-semibold mb-4">Hasil Pengolahan</h2>
            {processed ? (
              <>
                <img src={processed} className="max-h-80 mx-auto rounded-lg" />
                <button onClick={downloadImage} className="mt-6 w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl">
                  📥 Download Hasil
                </button>
              </>
            ) : (
              <div className="h-80 flex items-center justify-center text-gray-400 border-2 border-dashed rounded-xl">
                Hasil akan muncul di sini
              </div>
            )}
          </div>
        </div>

        {/* Kontrol Operasi */}
        <div className="mt-10 bg-white p-8 rounded-2xl shadow-lg">
          <h3 className="text-2xl font-bold mb-6">Operasi Pengolahan</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button onClick={() => processImage('grayscale')} disabled={isProcessing} className="bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl">Grayscale</button>
            <button onClick={() => processImage('binary')} disabled={isProcessing} className="bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl">Citra Biner</button>
            
            <button onClick={() => processImage('mean')} disabled={isProcessing} className="bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl">Mean Filter</button>
            <button onClick={() => processImage('sharpen')} disabled={isProcessing} className="bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl">Sharpening</button>
            <button onClick={() => processImage('sobel')} disabled={isProcessing} className="bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl">Edge Detection</button>
            
            <button onClick={() => processImage('add')} disabled={isProcessing} className="bg-purple-600 hover:bg-purple-700 text-white py-4 rounded-xl">Add (+)</button>
            <button onClick={() => processImage('subtract')} disabled={isProcessing} className="bg-purple-600 hover:bg-purple-700 text-white py-4 rounded-xl">Subtract (-)</button>
            <button onClick={() => processImage('and')} disabled={isProcessing} className="bg-purple-600 hover:bg-purple-700 text-white py-4 rounded-xl">AND</button>
            <button onClick={() => processImage('or')} disabled={isProcessing} className="bg-purple-600 hover:bg-purple-700 text-white py-4 rounded-xl">OR</button>
            
            <button onClick={() => processImage('erosion')} disabled={isProcessing} className="bg-orange-600 hover:bg-orange-700 text-white py-4 rounded-xl">Erosion</button>
            <button onClick={() => processImage('dilation')} disabled={isProcessing} className="bg-orange-600 hover:bg-orange-700 text-white py-4 rounded-xl">Dilation</button>
          </div>

          {operationName === 'binary' && (
            <div className="mt-6">
              <label>Threshold: {threshold}</label>
              <input type="range" min="0" max="255" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-full" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}