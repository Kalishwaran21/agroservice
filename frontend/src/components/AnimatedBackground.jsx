import React from 'react';
import { motion } from 'framer-motion';

const AnimatedBackground = () => {
    return (
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
            {/* Organic Shape 1 - Large Green Blob */}
            <motion.div
                animate={{
                    x: [0, 100, 0],
                    y: [0, -50, 0],
                    scale: [1, 1.1, 1],
                }}
                transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary-100/40 rounded-full blur-3xl mix-blend-multiply filter opacity-70"
            />

            {/* Organic Shape 2 - Orange/Yellow Blob */}
            <motion.div
                animate={{
                    x: [0, -70, 0],
                    y: [0, 100, 0],
                    scale: [1, 1.2, 1],
                }}
                transition={{
                    duration: 25,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 2
                }}
                className="absolute top-[20%] right-0 w-[400px] h-[400px] bg-secondary-100/40 rounded-full blur-3xl mix-blend-multiply filter opacity-70"
            />

            {/* Organic Shape 3 - Bottom Center */}
            <motion.div
                animate={{
                    x: [0, 50, -50, 0],
                    y: [0, 0, 50, 0]
                }}
                transition={{
                    duration: 30,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 5
                }}
                className="absolute -bottom-20 left-[20%] w-[600px] h-[600px] bg-green-50/50 rounded-full blur-3xl mix-blend-multiply filter opacity-70"
            />
        </div>
    );
};

export default AnimatedBackground;
