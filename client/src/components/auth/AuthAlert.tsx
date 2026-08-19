import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

interface AuthAlertProps {
  message: string;
  type: 'error' | 'success' | 'info';
}

const icons = {
  error: <AlertCircle className="w-4 h-4 shrink-0" />,
  success: <CheckCircle2 className="w-4 h-4 shrink-0" />,
  info: <Info className="w-4 h-4 shrink-0" />
};

const styles = {
  error: 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800/60',
  success: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60',
  info: 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800/60'
};

const AuthAlert: React.FC<AuthAlertProps> = ({ message, type }) => (
  <AnimatePresence>
    {message && (
      <motion.div
        key={message}
        initial={{ opacity: 0, y: -8, height: 0 }}
        animate={{ opacity: 1, y: 0, height: 'auto' }}
        exit={{ opacity: 0, y: -8, height: 0 }}
        transition={{ duration: 0.25 }}
        className={`flex items-start gap-3 p-4 rounded-2xl border text-sm leading-relaxed ${styles[type]}`}
      >
        {icons[type]}
        <span>{message}</span>
      </motion.div>
    )}
  </AnimatePresence>
);

export default AuthAlert;
