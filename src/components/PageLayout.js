import React from 'react';
import { motion } from 'framer-motion';
import Header from './Header';
import Footer from './Footer';
import Chatbot from './Chatbot';

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -8 },
};

export default function PageLayout({ children, title, icon }) {

  return (
    <div className="page-wrapper">
      <Header />
      <div style={{ display: 'flex', flex: 1, minHeight: 0, position: 'relative' }}>
        <motion.main
          className="main-content"
          style={{ flex: 1, minWidth: 0 }}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          {(title || icon) && (
            <div className="page-title">
              {icon && <i className={icon}></i>}
              {title}
            </div>
          )}
          {children}
        </motion.main>
      </div>
      <Footer />
      <Chatbot />
    </div>
  );
}
