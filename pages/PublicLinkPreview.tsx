
import React, { useEffect, useState } from 'react';
import { Link } from '../types';
import { appStore } from '../services/store';
import { t } from '../services/i18n';
import { ExternalLink, ShieldCheck, AlertTriangle, Loader2, Clock, Smartphone } from 'lucide-react';

interface PublicLinkPreviewProps {
  code: string;
}

const PublicLinkPreview: React.FC<PublicLinkPreviewProps> = ({ code }) => {
  const [link, setLink] = useState<Link | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [expired, setExpired] = useState(false);
  const [appScheme, setAppScheme] = useState<string | null>(null);

  // Helper to convert Web URL to App Scheme
  const getAppScheme = (url: string): string | null => {
      if (url.includes('shopee.vn') || url.includes('shopee.com')) {
          return url.replace('https://', 'shopee://').replace('http://', 'shopee://');
      }
      if (url.includes('facebook.com')) {
          // FB usually handled by Universal Links, but fb:// can force it
          return `fb://facewebmodal/f?href=${encodeURIComponent(url)}`;
      }
      if (url.includes('tiktok.com')) {
          return url.replace('https://', 'tiktok://').replace('http://', 'tiktok://');
      }
      if (url.includes('twitter.com') || url.includes('x.com')) {
          return `twitter://user?screen_name=Twitter`; // Simplified, usually Twitter universal links work better
      }
      return null;
  };

  useEffect(() => {
    // Simulate API fetch delay
    setTimeout(() => {
      const foundLink = appStore.getLinkByCode(code);
      
      if (foundLink) {
        // Check Expiration
        if (foundLink.expiresAt) {
          const expires = new Date(foundLink.expiresAt);
          const now = new Date();
          if (now > expires) {
            setExpired(true);
            setLoading(false);
            return;
          }
        }

        setLink(foundLink);
        // Increment view count in store
        appStore.incrementLinkViews(foundLink.id);
        
        // Dynamically update Meta Tags
        document.title = foundLink.title;
        
        const updateMeta = (name: string, content: string) => {
          let element = document.querySelector(`meta[property="${name}"]`) || document.querySelector(`meta[name="${name}"]`);
          if (!element) {
            element = document.createElement('meta');
            element.setAttribute('property', name);
            document.head.appendChild(element);
          }
          element.setAttribute('content', content);
        };

        updateMeta('og:title', foundLink.title);
        updateMeta('og:description', foundLink.description);
        if (foundLink.thumbnail) {
          updateMeta('og:image', foundLink.thumbnail);
        }
        updateMeta('description', foundLink.description);

        // Check for Deep Link
        if (foundLink.enableDeepLink) {
            const scheme = getAppScheme(foundLink.originalUrl);
            setAppScheme(scheme);
            
            // Auto-trigger on mobile
            if (scheme && /Mobi|Android/i.test(navigator.userAgent)) {
                window.location.href = scheme;
            }
        }
      }
      
      setLoading(false);
    }, 500);
  }, [code]);

  const handleRedirect = () => {
    if (!link || expired) return;
    setRedirecting(true);
    // Simulate a secure redirect
    setTimeout(() => {
      window.location.href = link.originalUrl;
    }, 800);
  };

  const handleAppOpen = () => {
      if (appScheme) {
          window.location.href = appScheme;
      }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="animate-spin text-primary-600" size={48} />
      </div>
    );
  }

  if (expired) {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full border border-orange-100">
          <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="text-orange-500" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Link Expired</h1>
          <p className="text-gray-500">This link was a temporary guest link and has expired.</p>
          <a href="/" className="mt-6 inline-block bg-orange-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors">Create New Link</a>
        </div>
      </div>
    )
  }

  if (!link) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full">
          <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="text-red-500" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Link Not Found</h1>
          <p className="text-gray-500">The link you are looking for does not exist or has been removed.</p>
          <a href="/" className="mt-6 inline-block text-primary-600 font-medium hover:underline">Go to Homepage</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-gray-200">
        
        {/* Thumbnail Preview Area */}
        <div className="relative h-64 bg-gray-900 flex items-center justify-center overflow-hidden">
          {link.thumbnail ? (
            <>
               <div 
                className="absolute inset-0 opacity-50 blur-xl bg-cover bg-center" 
                style={{ backgroundImage: `url(${link.thumbnail})` }}
               />
               <img 
                 src={link.thumbnail} 
                 alt={link.title} 
                 className="relative z-10 max-h-full max-w-full object-contain shadow-lg rounded-lg"
               />
            </>
          ) : (
            <div className="bg-gradient-to-br from-primary-500 to-indigo-600 w-full h-full flex items-center justify-center">
              <span className="text-white text-6xl font-bold opacity-30">PRO</span>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-3 leading-tight">
            {link.title}
          </h1>
          <p className="text-gray-600 mb-8 leading-relaxed">
            {link.description}
          </p>

          <div className="flex flex-col space-y-4">
            {link.enableDeepLink && appScheme && (
                <div className="bg-pink-50 border border-pink-100 p-4 rounded-xl text-center mb-2">
                    <p className="text-pink-800 text-sm font-bold mb-3">{t('app_detected') || 'App Detected'}</p>
                    <button
                        onClick={handleAppOpen}
                        className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-pink-500/30 flex items-center justify-center transition-all"
                    >
                        <Smartphone size={20} className="mr-2" />
                        {t('open_in_app') || 'Open in App'}
                    </button>
                </div>
            )}

            <button
              onClick={handleRedirect}
              disabled={redirecting}
              className="w-full bg-white border-2 border-primary-600 text-primary-700 hover:bg-primary-50 font-bold py-3 rounded-xl flex items-center justify-center transition-all"
            >
              {redirecting ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={20} />
                  Redirecting...
                </>
              ) : (
                <>
                  <span>Continue to Website</span>
                  <ExternalLink size={20} className="ml-2" />
                </>
              )}
            </button>
            
            <div className="flex items-center justify-center text-xs text-gray-400 mt-4">
              <ShieldCheck size={14} className="mr-1 text-green-500" />
              <span>Secure Link by ShortLink Pro</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center">
        <a href="/" className="text-gray-500 hover:text-gray-700 text-sm font-medium">
          Create your own short link for free
        </a>
      </div>
    </div>
  );
};

export default PublicLinkPreview;
