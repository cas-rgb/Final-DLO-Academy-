import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

interface DepthLayerProps {
    speed?: number;
    children: React.ReactNode;
    className?: string;
}

const DepthLayer: React.FC<DepthLayerProps> = ({ speed = 0.5, children, className = "" }) => {
    const { scrollY } = useScroll();
    const y = useTransform(scrollY, [0, 5000], [0, -5000 * speed]);

    return (
        <motion.div
            style={{ y }}
            className={`absolute inset-0 pointer-events-none z-0 ${className}`}
        >
            {children}
        </motion.div>
    );
};

export default DepthLayer;
