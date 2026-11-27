import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [toastAlerts, setToastAlerts] = useState([]);

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL || '/';
    const socketInstance = io(socketUrl, {
      transports: ['websocket', 'polling'],
      auth: token ? { token } : undefined,
      autoConnect: true,
    });

    socketInstance.on('connect', () => {
      // console.log('🟢 Connected to KrushiSetu Real-Time Socket Gateway:', socketInstance.id);
      setIsConnected(true);

      if (user?.id || user?._id) {
        socketInstance.emit('joinUser', user.id || user._id);
        if (user.role) {
          socketInstance.emit('joinRole', user.role);
        }
      }
    });

    socketInstance.on('disconnect', () => {
      // console.log('🔴 Disconnected from Socket');
      setIsConnected(false);
    });

    // Real-time notifications
    socketInstance.on('notification', (notification) => {
      addToast({
        id: Date.now(),
        type: notification.type || 'info',
        title: notification.title,
        message: notification.message,
        link: notification.link,
      });
    });

    // Outbid specific alert
    socketInstance.on('bidOutbid', (data) => {
      addToast({
        id: Date.now(),
        type: 'warning',
        title: '⚠️ You Were Outbid!',
        message: `Highest bid on '${data.productTitle}' is now ₹${data.newHighestBid}. Tap to raise bid.`,
        link: `/marketplace/${data.productId}`,
      });
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [user]);

  const addToast = (toast) => {
    setToastAlerts((prev) => [toast, ...prev.slice(0, 4)]);
    setTimeout(() => {
      setToastAlerts((prev) => prev.filter((t) => t.id !== toast.id));
    }, 6000);
  };

  const removeToast = (id) => {
    setToastAlerts((prev) => prev.filter((t) => t.id !== id));
  };

  const joinAuction = (productId) => {
    if (socket && productId) {
      socket.emit('joinAuction', productId);
    }
  };

  const leaveAuction = (productId) => {
    if (socket && productId) {
      socket.emit('leaveAuction', productId);
    }
  };

  const placeBidSocket = (productId, bidAmount, callback) => {
    if (!socket || !token) {
      return callback({ success: false, message: 'Socket is not connected or user is not logged in.' });
    }
    socket.emit('placeBid', { token, productId, bidAmount }, callback);
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        toastAlerts,
        removeToast,
        joinAuction,
        leaveAuction,
        placeBidSocket,
      }}
    >
      {children}
      {/* Real-Time Floating Toasts */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        {toastAlerts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto bg-slate-900/95 backdrop-blur text-white p-4 rounded-xl shadow-2xl border border-emerald-500/40 flex items-start gap-3 animate-fade-in transition-all"
          >
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold">
              ⚡
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-sm text-emerald-300 truncate">{toast.title}</h4>
              <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">{toast.message}</p>
              {toast.link && (
                <a
                  href={toast.link}
                  className="inline-block mt-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-medium underline"
                >
                  View update →
                </a>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white text-xs p-1"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
