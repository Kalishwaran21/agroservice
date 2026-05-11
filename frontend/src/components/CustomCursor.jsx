import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FaLeaf } from 'react-icons/fa';

const CustomCursor = () => {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [isHovering, setIsHovering] = useState(false);

    useEffect(() => {
        const mouseMove = (e) => {
            setMousePosition({
                x: e.clientX,
                y: e.clientY
            });
        };

        const handleMouseOver = (e) => {
            if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.closest('button') || e.target.closest('a') || e.target.getAttribute('role') === 'button') {
                setIsHovering(true);
            } else {
                setIsHovering(false);
            }
        };

        window.addEventListener("mousemove", mouseMove);
        window.addEventListener("mouseover", handleMouseOver);

        return () => {
            window.removeEventListener("mousemove", mouseMove);
            window.removeEventListener("mouseover", handleMouseOver);
        };
    }, []);

    const variants = {
        default: {
            x: mousePosition.x - 10,
            y: mousePosition.y - 10,
            rotate: 0,
            scale: 1,
            opacity: 0.8,
        },
        hover: {
            x: mousePosition.x - 12,
            y: mousePosition.y - 12,
            scale: 1.8,
            rotate: 45,
            opacity: 1,
            color: '#16a34a' // primary-600
        }
    };

    return (
        <motion.div
            className="fixed top-0 left-0 pointer-events-none z-[100] hidden md:block text-primary-500/80 drop-shadow-md"
            variants={variants}
            animate={isHovering ? "hover" : "default"}
            transition={{ type: "spring", stiffness: 800, damping: 40, mass: 0.1 }}
        >
            <FaLeaf size={24} />
        </motion.div>
    );
};

export default CustomCursor;
