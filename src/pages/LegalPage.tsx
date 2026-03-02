import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';
import dloLogo from '../assets/dlo-logo-official.svg';

const LegalPage: React.FC = () => {
    const { hash } = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [hash]);

    const sections = {
        'privacy-policy': {
            title: 'Privacy Policy',
            content: `
                <h3 class="text-2xl font-black mb-6">1. Introduction</h3>
                <p class="mb-6">DLO Academy ("we", "us", or "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your personal information in accordance with the Protection of Personal Information Act (POPIA) of South Africa.</p>
                
                <h3 class="text-2xl font-black mb-6">2. Information Collection</h3>
                <p class="mb-6">We collect personal information that you provide to us when you register for an account, subscribe to our newsletter, or contact us for support. This may include your name, email address, phone number, and professional details.</p>
                
                <h3 class="text-2xl font-black mb-6">3. Use of Information</h3>
                <p class="mb-4">We use your information to:</p>
                <ul class="list-disc pl-6 mb-6 space-y-2">
                    <li>Provide and maintain our services.</li>
                    <li>Process your registrations and certifications.</li>
                    <li>Communicate with you regarding updates and promotions.</li>
                    <li>Analyze usage to improve our platform.</li>
                </ul>

                <h3 class="text-2xl font-black mb-6">4. Data Security</h3>
                <p class="mb-6">We implement industry-standard security measures to protect your personal data from unauthorized access, alteration, or disclosure.</p>
            `
        },
        'terms-of-use': {
            title: 'Terms of Use',
            content: `
                <h3 class="text-2xl font-black mb-6">1. Acceptance of Terms</h3>
                <p class="mb-6">By accessing or using DLO Academy, you agree to be bound by these Terms of Use and all applicable laws and regulations.</p>
                
                <h3 class="text-2xl font-black mb-6">2. Use License</h3>
                <p class="mb-6">Permission is granted to temporarily download one copy of the materials on DLO Academy's website for personal, non-commercial transitory viewing only.</p>
                
                <h3 class="text-2xl font-black mb-6">3. Disclaimer</h3>
                <p class="mb-6">The materials on DLO Academy's website are provided on an 'as is' basis. We make no warranties, expressed or implied, and hereby disclaim and negate all other warranties including, without limitation, implied warranties or conditions of merchantability.</p>
            `
        },
        'cookie-policy': {
            title: 'Cookie Policy',
            content: `
                <h3 class="text-2xl font-black mb-6">1. What are Cookies?</h3>
                <p class="mb-6">Cookies are small text files stored on your device to enhance your browsing experience. They help us remember your preferences and understand how you interact with our site.</p>
                
                <h3 class="text-2xl font-black mb-6">2. How We Use Cookies</h3>
                <p class="mb-4">We use cookies for:</p>
                <ul class="list-disc pl-6 mb-6 space-y-2">
                    <li>Authentication: Keeping you signed in.</li>
                    <li>Preferences: Remembering your settings.</li>
                    <li>Analytics: Tracking site performance and usage.</li>
                </ul>
            `
        },
        'popia-compliance': {
            title: 'POPIA Compliance',
            content: `
                <h3 class="text-2xl font-black mb-6">Protection of Personal Information Act</h3>
                <p class="mb-6">DLO Academy fully complies with the South African Protection of Personal Information Act (POPIA). We ensure that all personal data is processed lawfully, fairly, and transparently.</p>
                
                <h3 class="text-2xl font-black mb-6">Your Rights</h3>
                <p class="mb-4">Under POPIA, you have the right to:</p>
                <ul class="list-disc pl-6 mb-6 space-y-2">
                    <li>Access your personal information.</li>
                    <li>Request correction or deletion of your data.</li>
                    <li>Object to the processing of your information.</li>
                    <li>Withdraw consent at any time.</li>
                </ul>
            `
        },
        'paia-manual': {
            title: 'PAIA Manual',
            content: `
                <h3 class="text-2xl font-black mb-6">Promotion of Access to Information Act</h3>
                <p class="mb-6">This manual is published in terms of Section 51 of the Promotion of Access to Information Act, No. 2 of 2000 (PAIA) and the Protection of Personal Information Act, No. 4 of 2013 (POPIA).</p>
                
                <h3 class="text-2xl font-black mb-6">Availability of Records</h3>
                <p class="mb-6">We maintain records required by South African law. Requests for access to these records must be made in accordance with the procedures outlined in this manual.</p>
            `
        }
    };

    const currentKey = hash.replace('#', '') || 'privacy-policy';
    const section = sections[currentKey as keyof typeof sections] || sections['privacy-policy'];

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-12 py-6 flex justify-between items-center">
                    <img
                        src={dloLogo}
                        alt="DLO Academy"
                        className="h-10 w-auto cursor-pointer"
                        onClick={() => navigate('/')}
                    />
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center space-x-2 text-primary font-black uppercase tracking-widest text-xs hover:opacity-70"
                    >
                        <ChevronLeftIcon className="w-4 h-4" />
                        <span>Back to Site</span>
                    </button>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-12 py-20 flex flex-col md:flex-row gap-16">
                {/* Sidebar Navigation */}
                <aside className="w-full md:w-64 space-y-2 flex-shrink-0">
                    <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-8 px-4">Legal Framework</h2>
                    {Object.keys(sections).map((key) => (
                        <button
                            key={key}
                            onClick={() => navigate(`/legal#${key}`)}
                            className={`w-full text-left px-4 py-4 rounded-xl font-bold transition-all ${currentKey === key ? 'bg-primary text-white shadow-lg' : 'text-gray-500 hover:bg-white hover:text-black'}`}
                        >
                            {sections[key as keyof typeof sections].title}
                        </button>
                    ))}
                </aside>

                {/* Content Area */}
                <article className="flex-1 bg-white rounded-3xl p-10 md:p-16 shadow-sm border border-gray-100">
                    <motion.div
                        key={currentKey}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="prose prose-lg max-w-none"
                    >
                        <span className="text-primary font-black uppercase tracking-widest text-xs mb-4 block">Official Document</span>
                        <h1 className="text-4xl md:text-5xl font-black mb-12 text-black leading-tight">
                            {section.title}
                        </h1>
                        <div
                            className="text-gray-600 leading-relaxed font-medium"
                            dangerouslySetInnerHTML={{ __html: section.content }}
                        />
                    </motion.div>
                </article>
            </main>

            {/* Simple Footer */}
            <footer className="bg-white border-t border-gray-100 py-12">
                <div className="max-w-7xl mx-auto px-12 text-center">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                        © {new Date().getFullYear()} DLO Energy Resources. All Rights Reserved.
                    </p>
                </div>
            </footer>
        </div >
    );
};

export default LegalPage;
