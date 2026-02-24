"use client";

import { motion, AnimatePresence } from 'framer-motion';

export default function CountryCard({ country }: { country: any }) {
    const { ADMIN, POP_EST, REGION_UN } = country?.properties || {};

    return (
        <div className="absolute top-10 right-10 pointer-events-none z-50">
            <AnimatePresence>
                {country && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                        className="w-80 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-[0_0_30px_rgba(0,0,0,0.5)] text-white font-sans"
                    >
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 rounded-full overflow-hidden bg-white/20 flex-shrink-0 flex items-center justify-center text-xl font-bold">
                                {ADMIN ? ADMIN.charAt(0) : '?'}
                            </div>
                            <div>
                                <h2 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                                    {ADMIN || 'Unknown Country'}
                                </h2>
                                <p className="text-sm text-gray-300">{REGION_UN || 'Global'}</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-white/10">
                                <span className="text-gray-400 text-sm">Population</span>
                                <span className="font-medium text-blue-200">
                                    {POP_EST ? POP_EST.toLocaleString() : 'N/A'}
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/10">
                                <span className="text-gray-400 text-sm">Status</span>
                                <span className="font-medium text-emerald-400 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                    Active Region
                                </span>
                            </div>
                        </div>

                        <p className="mt-4 text-xs text-gray-400 leading-relaxed">
                            Real-time demographic data and interactive global metrics tracking system.
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
