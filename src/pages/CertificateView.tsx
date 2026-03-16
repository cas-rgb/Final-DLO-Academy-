import React, { useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import html2canvas from 'html2canvas'; // Import html2canvas (needs to be installed)
import { ArrowDownTrayIcon, ChevronRightIcon } from '../components/icons';

const CertificateView: React.FC = () => {
    const { courseId } = useParams<{ courseId: string }>();
    const { user } = useAuth();
    const { courses } = useData();
    const navigate = useNavigate();
    const certificateRef = useRef<HTMLDivElement>(null);

    const course = courses.find((c) => c.id === courseId);

    const template = course.certificateTemplate || {
        issuerName: 'Linda Mabhena-Olagunju',
        issuerTitle: 'Founder & CEO, DLO Energy Resources',
        primaryColor: '#D0A700'
    };

    const handleDownload = async () => {
        if (certificateRef.current) {
            try {
                const canvas = await html2canvas(certificateRef.current, {
                    scale: 2, // Higher resolution
                    useCORS: true, // Handle cross-origin images
                    backgroundColor: '#ffffff'
                });

                const image = canvas.toDataURL("image/png");
                const link = document.createElement('a');
                link.href = image;
                link.download = `DLO_Academy_Certificate_${course.title.replace(/\s+/g, '_')}.png`;
                link.click();
            } catch (error) {
                console.error("Error generating certificate:", error);
                alert("Could not generate certificate image. Please try again.");
            }
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-12">
            <button onClick={() => navigate('/dashboard')} className="mb-6 text-gray-500 hover:text-gray-700 flex items-center group">
                <span className="mr-2 transition-transform group-hover:-translate-x-1">←</span> Back to Dashboard
            </button>
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden mb-8 border border-gray-100">
                <div
                    ref={certificateRef}
                    className="p-16 text-center border-[12px] border-double relative bg-white min-h-[650px] flex flex-col justify-center"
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

                    <div className="relative z-10">
                        <img
                            src="/dlo-logo-final.png"
                            alt="DLO Academy Logo"
                            className="h-14 mx-auto mb-10"
                        />

                        <h1 className="text-5xl font-serif font-black text-gray-900 mb-2 tracking-tight uppercase">Certificate of Completion</h1>
                        <p className="text-xl text-gray-400 italic mb-10 font-medium">This is to certify that</p>

                        <h2 className="text-5xl font-black mb-8 pb-4 inline-block px-12 border-b-2 border-gray-100" style={{ color: template.primaryColor || '#D0A700' }}>
                            {user.name}
                        </h2>

                        <p className="text-lg text-gray-500 mb-4 font-bold uppercase tracking-widest">Has successfully completed the course</p>

                        <h3 className="text-4xl font-black text-gray-900 mb-8 tracking-tight">{course.title}</h3>

                        <p className="text-lg text-gray-400 mb-16 max-w-2xl mx-auto leading-relaxed">
                            Demonstrating exceptional commitment to excellence in the field of sustainable energy and digital transformation.
                        </p>

                        <div className="flex justify-between items-end px-10 mt-12">
                            <div className="text-left">
                                {template.signatureUrl ? (
                                    <img src={template.signatureUrl} alt="Signature" className="h-12 mb-2 object-contain" />
                                ) : (
                                    <div className="h-12 mb-2" />
                                )}
                                <div className="w-56 border-b-2 border-gray-900 mb-3"></div>
                                <p className="text-sm font-black text-gray-900 uppercase tracking-widest leading-none">{template.issuerName}</p>
                                <p className="text-[10px] text-gray-500 font-bold uppercase mt-1 tracking-tighter">{template.issuerTitle}</p>
                            </div>

                            <div className="text-right">
                                <p className="text-2xl font-black text-gray-900 mb-2 leading-none">{new Date().toLocaleDateString()}</p>
                                <div className="w-32 border-b-2 border-gray-100 mb-3 ml-auto"></div>
                                <p className="text-[10px] text-gray-400 font-black uppercase tracking-[0.2em]">Issue Date</p>
                            </div>
                        </div>
                    </div>

                    {/* Badge Seal */}
                    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 opacity-20 pointer-events-none">
                        <div className="w-24 h-24 border-4 border-gray-200 rounded-full flex items-center justify-center">
                            <div className="w-16 h-16 border-2 border-gray-100 rounded-full"></div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-center">
                <button
                    onClick={handleDownload}
                    className="bg-[#D0A700] text-white px-8 py-3 rounded-full font-bold hover:bg-[#A68500] shadow-lg transition-transform transform hover:scale-105 flex items-center"
                >
                    <ArrowDownTrayIcon className="h-5 w-5 mr-3" />
                    Download Certificate
                </button>
            </div>
        </div>
    );
};

export default CertificateView;
