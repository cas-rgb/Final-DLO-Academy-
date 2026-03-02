import React, { useState, useRef } from 'react';
import {
    PhotoIcon,
    ArrowPathIcon,
    PencilIcon,
    VariableIcon,
    SwatchIcon,
    SparklesIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline';
import { Course } from '../../types';
import { uploadFile } from '../../services/databaseService';

interface CertificateDesignerProps {
    course: Course;
    onUpdate: (updates: Partial<Course['certificateTemplate']>) => void;
}

const CertificateDesigner: React.FC<CertificateDesignerProps> = ({ course, onUpdate }) => {
    const template = course.certificateTemplate || {
        issuerName: 'Linda Mabhena-Olagunju',
        issuerTitle: 'Founder & CEO, DLO Energy Resources',
        primaryColor: '#D0A700',
        showVerificationQR: false
    };

    const signatureInputRef = useRef<HTMLInputElement>(null);
    const bgInputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState<string | null>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'signatureUrl' | 'backgroundUrl') => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(field);
        try {
            const url = await uploadFile(file, `courses/${course.id}/certificates/${field}_${Date.now()}`);
            onUpdate({ [field]: url });
        } catch (error) {
            console.error("Upload failed", error);
            alert("Upload failed. Please try again.");
        } finally {
            setUploading(null);
        }
    };

    const colors = [
        { name: 'Neon Gold', hex: '#D0A700' },
        { name: 'Royal Blue', hex: '#1e3a8a' },
        { name: 'Forest Green', hex: '#064e3b' },
        { name: 'Midnight', hex: '#1c1d1f' },
        { name: 'Ruby', hex: '#991b1b' },
    ];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Controls Side */}
            <div className="space-y-8 animate-fade-in">
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                    <div>
                        <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-1 flex items-center space-x-2">
                            <VariableIcon className="w-4 h-4 text-primary" />
                            <span>Issuer Information</span>
                        </h3>
                        <p className="text-xs text-gray-400 mb-4">This information appears at the bottom of the certificate</p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 tracking-tighter">Authorized Signatory Name</label>
                                <input
                                    type="text"
                                    value={template.issuerName}
                                    onChange={(e) => onUpdate({ issuerName: e.target.value })}
                                    className="w-full px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary focus:bg-white transition-all text-sm font-bold"
                                    placeholder="e.g. Linda Mabhena-Olagunju"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase mb-2 tracking-tighter">Signatory Designation / Title</label>
                                <input
                                    type="text"
                                    value={template.issuerTitle}
                                    onChange={(e) => onUpdate({ issuerTitle: e.target.value })}
                                    className="w-full px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary focus:bg-white transition-all text-sm font-bold"
                                    placeholder="e.g. Founder & CEO, DLO Energy"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-gray-50 space-y-6">
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                            <div className="flex items-center space-x-3">
                                <CheckCircleIcon className="w-5 h-5 text-primary" />
                                <div>
                                    <p className="text-xs font-black text-gray-900 uppercase tracking-tight">QR Verification</p>
                                    <p className="text-[10px] text-gray-400 font-medium">Add professional credibility</p>
                                </div>
                            </div>
                            <button
                                onClick={() => onUpdate({ showVerificationQR: !template.showVerificationQR })}
                                className={`w-12 h-6 rounded-full transition-all relative ${template.showVerificationQR ? 'bg-primary' : 'bg-gray-200'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${template.showVerificationQR ? 'left-7' : 'left-1'}`} />
                            </button>
                        </div>

                        <div>
                            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-4 flex items-center space-x-2">
                                <SwatchIcon className="w-4 h-4 text-primary" />
                                <span>Branding & Assets</span>
                            </h3>

                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <button
                                    onClick={() => signatureInputRef.current?.click()}
                                    disabled={uploading === 'signatureUrl'}
                                    className="p-4 bg-gray-50 border border-gray-100 rounded-2xl flex flex-col items-center justify-center space-y-2 hover:bg-gray-100 transition-all border-dashed"
                                >
                                    {uploading === 'signatureUrl' ? (
                                        <ArrowPathIcon className="w-5 h-5 animate-spin text-primary" />
                                    ) : (
                                        <PencilIcon className="w-5 h-5 text-gray-400" />
                                    )}
                                    <span className="text-[10px] font-black text-gray-500 uppercase">Upload Signature</span>
                                </button>
                                <input type="file" ref={signatureInputRef} hidden onChange={(e) => handleFileUpload(e, 'signatureUrl')} />

                                <button
                                    onClick={() => bgInputRef.current?.click()}
                                    disabled={uploading === 'backgroundUrl'}
                                    className="p-4 bg-gray-50 border border-gray-100 rounded-2xl flex flex-col items-center justify-center space-y-2 hover:bg-gray-100 transition-all border-dashed"
                                >
                                    {uploading === 'backgroundUrl' ? (
                                        <ArrowPathIcon className="w-5 h-5 animate-spin text-primary" />
                                    ) : (
                                        <PhotoIcon className="w-5 h-5 text-gray-400" />
                                    )}
                                    <span className="text-[10px] font-black text-gray-500 uppercase">Upload Watermark</span>
                                </button>
                                <input type="file" ref={bgInputRef} hidden onChange={(e) => handleFileUpload(e, 'backgroundUrl')} />
                            </div>

                            <div className="flex flex-col items-center">
                                <label className="block text-[10px] font-black text-gray-400 uppercase mb-3 tracking-tighter">Theme Color</label>
                                <div className="flex justify-center space-x-3">
                                    {colors.map(color => (
                                        <button
                                            key={color.hex}
                                            onClick={() => onUpdate({ primaryColor: color.hex })}
                                            className={`w-10 h-10 rounded-full border-4 transition-all ${template.primaryColor === color.hex ? 'border-primary ring-4 ring-primary/10 scale-110' : 'border-white'}`}
                                            style={{ backgroundColor: color.hex }}
                                            title={color.name}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-primary/5 p-6 rounded-3xl border border-primary/10">
                    <div className="flex items-start space-x-4">
                        <div className="bg-primary/20 p-2 rounded-xl">
                            <SparklesIcon className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <h4 className="text-sm font-black text-primary uppercase tracking-widest mb-1">AI Template Assist</h4>
                            <p className="text-xs text-primary/60 leading-relaxed font-medium">Use AI to generate professional, industry-specific text for your certificates.</p>
                            <button className="mt-3 px-4 py-2 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 transition-all">
                                Generate Issuer Bio
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Preview Side */}
            <div className="relative group">
                <div className="sticky top-24">
                    <div className="flex items-center justify-between mb-4 px-2">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Live Certificate Preview</label>
                        <span className="text-[10px] font-black text-primary bg-primary/10 px-3 py-1 rounded-full uppercase">Facilitator View</span>
                    </div>

                    {/* Mini Certificate Render */}
                    <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden transform scale-[0.85] origin-top">
                        <div
                            className="p-10 text-center border-[8px] border-double relative bg-white min-h-[500px] flex flex-col justify-center select-none"
                            style={{ borderColor: template.primaryColor || '#D0A700' }}
                        >
                            {/* Background Decoration */}
                            {template.backgroundUrl && (
                                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                                    <img src={template.backgroundUrl} alt="" className="w-full h-full object-cover opacity-10" />
                                </div>
                            )}

                            <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center z-0">
                                <img src="/dlo-logo-final.png" alt="" className="w-3/4 grayscale" />
                            </div>

                            <div className="relative z-10 scale-[0.8]">
                                <img
                                    src="/dlo-logo-final.png"
                                    alt="Logo"
                                    className="h-10 mx-auto mb-6"
                                />

                                <h1 className="text-3xl font-serif font-black text-gray-900 mb-1 uppercase tracking-tight">Certificate of Completion</h1>
                                <p className="text-sm text-gray-400 italic mb-6">This is to certify that</p>

                                <h2 className="text-4xl font-black mb-6 pb-2 inline-block px-8 border-b-2 border-gray-100" style={{ color: template.primaryColor || '#D0A700' }}>
                                    [ LEARNER NAME ]
                                </h2>

                                <p className="text-xs text-gray-400 mb-2 font-black uppercase tracking-widest">Successfully completed</p>
                                <h3 className="text-2xl font-black text-gray-900 mb-10">{course.title || '[ COURSE TITLE ]'}</h3>

                                <div className="flex justify-between items-end px-4 mt-8">
                                    <div className="text-left">
                                        {template.signatureUrl ? (
                                            <img src={template.signatureUrl} alt="Signature" className="h-10 mb-2 object-contain" />
                                        ) : (
                                            <div className="h-10 mb-2 w-32 border-b-2 border-gray-900 opacity-20 border-dashed" />
                                        )}
                                        <p className="text-[11px] font-black text-gray-900 uppercase tracking-widest leading-none">{template.issuerName || 'Name'}</p>
                                        <p className="text-[8px] text-gray-400 font-bold uppercase mt-1 tracking-tighter">{template.issuerTitle || 'Title'}</p>
                                    </div>

                                    {template.showVerificationQR && (
                                        <div className="flex flex-col items-center">
                                            <div className="w-16 h-16 border-2 p-1 rounded-lg mb-1" style={{ borderColor: template.primaryColor + '40' }}>
                                                <div className="w-full h-full bg-slate-900 rounded-md flex items-center justify-center p-1">
                                                    {/* Simulated QR Code SVG */}
                                                    <svg viewBox="0 0 100 100" className="w-full h-full text-white fill-current">
                                                        <rect x="0" y="0" width="30" height="30" />
                                                        <rect x="70" y="0" width="30" height="30" />
                                                        <rect x="0" y="70" width="30" height="30" />
                                                        <rect x="35" y="35" width="30" height="30" />
                                                        <rect x="70" y="70" width="10" height="10" />
                                                        <rect x="85" y="85" width="15" height="15" />
                                                        <rect x="10" y="40" width="5" height="5" />
                                                        <rect x="40" y="10" width="5" height="5" />
                                                    </svg>
                                                </div>
                                            </div>
                                            <p className="text-[6px] font-black text-gray-400 uppercase tracking-[0.2em]">VERIFY: DLO-{course.id.split('-')[1]?.toUpperCase() || 'REF'}</p>
                                        </div>
                                    )}

                                    <div className="text-right">
                                        <p className="text-lg font-black text-gray-900 mb-1 leading-none">01/03/2026</p>
                                        <p className="text-[8px] text-gray-400 font-black uppercase tracking-widest">Issue Date</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <p className="text-center text-[10px] text-gray-400 font-bold -mt-10 uppercase tracking-widest">Interactive logic disabled in designer</p>
                </div>
            </div>
        </div>
    );
};

export default CertificateDesigner;
