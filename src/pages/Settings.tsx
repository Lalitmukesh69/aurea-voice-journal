import React, { useState, useEffect, useRef } from 'react';
import { 
  LogOut, 
  CreditCard, 
  Check, 
  Download, 
  Trash2, 
  Lock, 
  MapPin,
  AlertTriangle,
  Sparkles,
  Save,
  Loader2,
  Camera,
  X
} from 'lucide-react';
import DashboardSidebar from '@/components/DashboardSidebar';
import MobileNavigation from '@/components/MobileNavigation';
import FullPageLoader from '@/components/FullPageLoader';
import { ProtectedVault } from '@/components/ProtectedVault';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { useAvatarUpload } from '@/hooks/useAvatarUpload';
import { useSubscription } from '@/hooks/useSubscription';

// --- Toast Notification ---
const Toast = ({ message, onClose }: { message: string; onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-foreground text-background px-6 py-3 rounded-full shadow-lg flex items-center gap-3 z-50 toast-enter">
      <Check size={16} className="text-human" />
      <span className="font-mono text-xs font-medium tracking-wide">{message}</span>
    </div>
  );
};

// --- Delete Account Modal ---
const DeleteModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [confirmText, setConfirmText] = useState('');
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm modal-backdrop" onClick={onClose}></div>
      <div className="bg-card rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl relative z-10 animate-fade-in">
        <div className="flex items-center gap-3 text-red-600 mb-4">
          <AlertTriangle size={24} />
          <h3 className="font-serif text-2xl">Delete Account?</h3>
        </div>
        
        <p className="text-foreground/70 mb-6 leading-relaxed">
          This action is <span className="font-bold text-foreground">irreversible</span>. 
          Your legacy book progress, all 142 entries, and emotional graphs will be permanently wiped from our servers.
        </p>

        <label className="font-mono text-[10px] text-foreground/40 uppercase tracking-widest block mb-2">
          Type "DELETE" to confirm
        </label>
        <input 
          type="text" 
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          className="w-full border border-foreground/20 rounded-lg p-3 mb-6 focus:border-red-500 focus:outline-none font-mono bg-background"
          placeholder="DELETE"
        />

        <div className="flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 py-3 rounded-lg border border-foreground/10 text-foreground hover:bg-muted transition-colors"
          >
            Cancel
          </button>
          <button 
            disabled={confirmText !== 'DELETE'}
            className="flex-1 py-3 rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Delete Everything
          </button>
        </div>
      </div>
    </div>
  );
};

const Settings = () => {
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('Preferences Updated');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [autoAnalysis, setAutoAnalysis] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { user, signOut } = useAuth();
  const { profile, loading: profileLoading, updateProfile, refetch: refetchProfile } = useProfile();
  const { uploadAvatar, deleteAvatar, uploading: avatarUploading, error: avatarError } = useAvatarUpload();
  const { subscription, getCurrentPlan, loading: subscriptionLoading } = useSubscription();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Local state for form fields
  const [auriPersona, setAuriPersona] = useState('therapist');
  const [writingStyle, setWritingStyle] = useState('natural');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingZip, setShippingZip] = useState('');
  const [shippingCountry, setShippingCountry] = useState('');

  // Load profile data when available
  useEffect(() => {
    if (profile) {
      setAuriPersona(profile.auri_persona || 'therapist');
      setWritingStyle(profile.writing_style || 'natural');
      setShippingAddress(profile.shipping_address_line1 || '');
      setShippingCity(profile.shipping_city || '');
      setShippingZip(profile.shipping_zip || '');
      setShippingCountry(profile.shipping_country || '');
    }
  }, [profile]);

  const userName = profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || 'User';
  const userEmail = profile?.email || user?.email || '';
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/notionists/svg?seed=${userEmail || 'default'}`;
  const memberSince = user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '';

  // Get current plan info
  const currentPlan = getCurrentPlan();
  const planDisplayName = currentPlan?.display_name || 'Free';
  const planPrice = subscription?.billing_cycle === 'yearly' 
    ? currentPlan?.yearly_price 
    : currentPlan?.monthly_price;
  const nextBillingDate = subscription?.current_period_end 
    ? new Date(subscription.current_period_end).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : null;

  // Handle avatar upload
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const result = await uploadAvatar(file);
    if (result) {
      await refetchProfile();
      setToastMessage('Avatar updated successfully');
      setShowToast(true);
    }
  };

  const handleDeleteAvatar = async () => {
    const success = await deleteAvatar();
    if (success) {
      await refetchProfile();
      setToastMessage('Avatar removed');
      setShowToast(true);
    }
  };

  const handleSave = () => {
    setToastMessage('Preferences Updated');
    setShowToast(true);
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    
    const { error } = await updateProfile({
      auri_persona: auriPersona,
      writing_style: writingStyle,
      shipping_address_line1: shippingAddress,
      shipping_city: shippingCity,
      shipping_zip: shippingZip,
      shipping_country: shippingCountry,
    });

    if (!error) {
      setToastMessage('Settings saved');
      setShowToast(true);
    }
    setIsSaving(false);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (profileLoading) {
    return <FullPageLoader />;
  }

  return (
    <ProtectedVault>
    <div className="min-h-screen relative bg-background overflow-hidden">
      <div className="noise-overlay"></div>
      
      <DashboardSidebar isFocused={false} activeTab="Settings" />
      
      <main className="md:pl-64 min-h-screen relative z-10 p-6 md:p-12 pb-32">
        <div className="max-w-[800px] mx-auto">
          
          {/* Header */}
          <header className="mb-12">
            <h1 className="font-serif text-4xl text-foreground mb-2">Settings & Preferences</h1>
            <p className="text-foreground/60 font-light text-lg">Manage your account, privacy, and legacy.</p>
          </header>

          {/* Section 1: Identity */}
          <section className="bg-card rounded-2xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-foreground/5 flex flex-col sm:flex-row items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-4 w-full sm:w-auto">
              {/* Avatar with upload overlay */}
              <div className="relative group">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div 
                  className="w-16 h-16 rounded-full bg-muted overflow-hidden border-2 border-card shadow-md cursor-pointer"
                  onClick={handleAvatarClick}
                >
                  {avatarUploading ? (
                    <div className="w-full h-full flex items-center justify-center bg-muted">
                      <Loader2 size={20} className="animate-spin text-foreground/50" />
                    </div>
                  ) : (
                    <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                  )}
                </div>
                {/* Hover overlay */}
                <div 
                  className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity"
                  onClick={handleAvatarClick}
                >
                  <Camera size={20} className="text-white" />
                </div>
                {/* Delete button (only show if user has custom avatar) */}
                {profile?.avatar_url && !avatarUploading && (
                  <button
                    onClick={handleDeleteAvatar}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    title="Remove avatar"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
              <div>
                <h3 className="font-serif text-2xl text-foreground">{userName}</h3>
                <div className="flex flex-col sm:flex-row gap-1 sm:gap-3 text-sm text-foreground/40 font-mono">
                  <span>{userEmail}</span>
                  {memberSince && (
                    <>
                      <span className="hidden sm:inline">•</span>
                      <span>Member since {memberSince}</span>
                    </>
                  )}
                </div>
                {avatarError && (
                  <p className="text-red-500 text-xs mt-1">{avatarError}</p>
                )}
              </div>
            </div>
            <button 
              onClick={handleSignOut}
              className="px-5 py-2 rounded-full border border-foreground/10 text-foreground hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors text-sm font-medium w-full sm:w-auto flex items-center justify-center gap-2"
            >
              <LogOut size={16} /> Sign Out
            </button>
          </section>

          {/* Section 2: Membership */}
          <section className={`rounded-2xl p-8 mb-8 relative overflow-hidden group ${
            subscription?.status === 'active' 
              ? 'bg-[#fffaf5] border-2 border-[#D4A373]' 
              : 'bg-card border border-foreground/5'
          }`}>
            {subscription?.status === 'active' && (
              <div className="absolute top-0 right-0 bg-[#D4A373] text-white px-4 py-1 rounded-bl-xl text-xs font-bold tracking-widest uppercase">
                Active
              </div>
            )}
            
            <div className="flex items-start gap-4 mb-6">
              <div className={`p-3 rounded-xl ${subscription?.status === 'active' ? 'bg-[#D4A373]/10' : 'bg-muted'}`}>
                <Sparkles className={`w-6 h-6 ${subscription?.status === 'active' ? 'text-[#D4A373]' : 'text-foreground/40'}`} />
              </div>
              <div>
                <h3 className="font-serif text-2xl text-foreground mb-1">
                  {planDisplayName} Plan 
                  {planPrice !== undefined && planPrice > 0 && (
                    <span className="text-base text-foreground/40 font-sans font-normal"> (${planPrice}/{subscription?.billing_cycle === 'yearly' ? 'yr' : 'mo'})</span>
                  )}
                </h3>
                {nextBillingDate && (
                  <p className="font-mono text-xs text-foreground/50 flex items-center gap-2">
                    <CreditCard size={12} /> Next billing on {nextBillingDate}
                  </p>
                )}
                {!subscription && (
                  <p className="font-mono text-xs text-foreground/50">No active subscription</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-4 mb-8">
              {(currentPlan?.features || ['Basic journaling', 'Limited entries']).map(feature => (
                <span key={feature} className={`flex items-center gap-2 text-sm text-foreground/70 px-3 py-1 rounded-full border ${
                  subscription?.status === 'active' 
                    ? 'bg-white/50 border-[#D4A373]/20' 
                    : 'bg-muted border-foreground/10'
                }`}>
                  <Check size={14} className={subscription?.status === 'active' ? 'text-[#D4A373]' : 'text-foreground/40'} /> {feature}
                </span>
              ))}
            </div>

            <div className="flex gap-4">
              {subscription ? (
                <>
                  <button className="bg-foreground text-background px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-foreground/90 transition-colors shadow-lg">
                    Manage Subscription
                  </button>
                  <button className="text-foreground/60 hover:text-foreground px-5 py-2.5 text-sm font-medium transition-colors">
                    View Invoice History
                  </button>
                </>
              ) : (
                <a 
                  href="/upgrade" 
                  className="bg-human text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-human/90 transition-colors shadow-lg"
                >
                  Upgrade Your Plan
                </a>
              )}
            </div>
          </section>

          {/* Section 3: AI Preferences */}
          <section className="bg-card rounded-2xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-foreground/5 mb-8">
            <h3 className="font-serif text-2xl text-foreground mb-6 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-ai"></div>
              AI Personality & Tone
            </h3>

            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Auri's Persona</label>
                  <p className="text-xs text-foreground/50 max-w-sm">How the AI interacts with you during reflection sessions.</p>
                </div>
                <select 
                  value={auriPersona}
                  onChange={(e) => setAuriPersona(e.target.value)}
                  className="custom-select min-w-[200px] bg-background border border-foreground/10 text-foreground text-sm rounded-lg p-2.5 focus:ring-ai focus:border-ai outline-none cursor-pointer"
                >
                  <option value="therapist">Empathetic Therapist</option>
                  <option value="stoic">Stoic Coach</option>
                  <option value="friend">Curious Friend</option>
                  <option value="archivist">Minimalist Observer</option>
                </select>
              </div>

              <div className="h-px bg-foreground/5 w-full"></div>

              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Rewrite Style</label>
                  <p className="text-xs text-foreground/50 max-w-sm">The tone used when converting voice notes to text.</p>
                </div>
                <select 
                  value={writingStyle}
                  onChange={(e) => setWritingStyle(e.target.value)}
                  className="custom-select min-w-[200px] bg-background border border-foreground/10 text-foreground text-sm rounded-lg p-2.5 focus:ring-ai focus:border-ai outline-none cursor-pointer"
                >
                  <option value="literary">Literary & Flowery</option>
                  <option value="direct">Concise & Journalistic</option>
                  <option value="natural">Raw & Authentic</option>
                </select>
              </div>

              <div className="h-px bg-foreground/5 w-full"></div>

              <div className="flex justify-between items-center w-full">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Weekly Emotional Insights</label>
                  <p className="text-xs text-foreground/50 max-w-sm">Allow Auri to generate summary analysis cards.</p>
                </div>
                <div className="relative">
                  <input 
                    type="checkbox" 
                    id="toggle-analysis" 
                    className="sr-only toggle-checkbox"
                    checked={autoAnalysis}
                    onChange={(e) => {
                      setAutoAnalysis(e.target.checked);
                      handleSave();
                    }}
                  />
                  <label htmlFor="toggle-analysis" className="toggle-label"></label>
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: Privacy & Data */}
          <section className="bg-card rounded-2xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-foreground/5 mb-8 relative overflow-hidden">
             <Lock className="absolute -bottom-6 -right-6 w-32 h-32 text-foreground/[0.02]" />
             
             <h3 className="font-serif text-2xl text-foreground mb-6">Privacy & Exports</h3>
             
             <div className="flex flex-col sm:flex-row gap-4 mb-8">
               <button className="flex-1 flex items-center justify-center gap-2 bg-background border border-foreground/10 py-3 rounded-lg text-sm text-foreground hover:bg-muted transition-colors">
                 <Download size={16} /> Download All Data (JSON)
               </button>
               <button className="flex-1 flex items-center justify-center gap-2 bg-background border border-foreground/10 py-3 rounded-lg text-sm text-foreground hover:bg-muted transition-colors">
                 <Download size={16} /> Download PDF Backup
               </button>
             </div>

             <div className="pt-6 border-t border-foreground/5">
               <button 
                 onClick={() => setShowDeleteModal(true)}
                 className="flex items-center gap-2 text-red-600 text-sm hover:underline opacity-80 hover:opacity-100 transition-opacity"
               >
                 <Trash2 size={16} /> Delete Account & Wipe All Data
               </button>
               <p className="text-[10px] text-foreground/40 mt-2 max-w-md">
                 This action is irreversible. Your legacy book progress will be lost and cannot be recovered by our team.
               </p>
             </div>
          </section>

          {/* Section 5: Shipping */}
          <section className="bg-card rounded-2xl p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-foreground/5 mb-8">
             <div className="flex items-center gap-2 mb-6">
               <MapPin size={20} className="text-foreground/40" />
               <h3 className="font-serif text-2xl text-foreground">Shipping Address</h3>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                   <label className="font-mono text-[10px] uppercase text-foreground/40 mb-1 block">Full Name</label>
                   <input type="text" defaultValue={userName} className="w-full bg-background rounded-lg p-3 text-sm border border-foreground/5 focus:border-foreground/20 outline-none" />
                 </div>
                <div className="md:col-span-2">
                  <label className="font-mono text-[10px] uppercase text-foreground/40 mb-1 block">Address Line 1</label>
                  <input 
                    type="text" 
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="123 Writer's Lane, Apt 4B"
                    className="w-full bg-background rounded-lg p-3 text-sm border border-foreground/5 focus:border-foreground/20 outline-none" 
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-foreground/40 mb-1 block">City</label>
                  <input 
                    type="text" 
                    value={shippingCity}
                    onChange={(e) => setShippingCity(e.target.value)}
                    placeholder="San Francisco"
                    className="w-full bg-background rounded-lg p-3 text-sm border border-foreground/5 focus:border-foreground/20 outline-none" 
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-foreground/40 mb-1 block">Zip Code</label>
                  <input 
                    type="text" 
                    value={shippingZip}
                    onChange={(e) => setShippingZip(e.target.value)}
                    placeholder="94103"
                    className="w-full bg-background rounded-lg p-3 text-sm border border-foreground/5 focus:border-foreground/20 outline-none" 
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="font-mono text-[10px] uppercase text-foreground/40 mb-1 block">Country</label>
                  <input 
                    type="text" 
                    value={shippingCountry}
                    onChange={(e) => setShippingCountry(e.target.value)}
                    placeholder="United States"
                    className="w-full bg-background rounded-lg p-3 text-sm border border-foreground/5 focus:border-foreground/20 outline-none" 
                  />
                </div>
             </div>
             <p className="text-[10px] text-foreground/40 mt-4 flex items-center gap-1">
               <Lock size={10} /> Used only for delivering your physical Life Book.
             </p>
             
             <div className="mt-6 flex justify-end">
               <button onClick={handleSave} className="bg-foreground text-background px-6 py-2 rounded-lg text-sm hover:bg-foreground/90 transition-colors">
                 Save Address
               </button>
             </div>
           </section>

          {/* Save All Settings Button */}
          <div className="sticky bottom-6 flex justify-center">
            <button 
              onClick={handleSaveAll}
              disabled={isSaving}
              className="bg-foreground text-background px-8 py-3 rounded-xl font-medium hover:bg-foreground/90 transition-all shadow-lg flex items-center gap-2 disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Settings
                </>
              )}
            </button>
          </div>

        </div>
      </main>

      {/* Overlays */}
      {showToast && <Toast message={toastMessage} onClose={() => setShowToast(false)} />}
      <DeleteModal isOpen={showDeleteModal} onClose={() => setShowDeleteModal(false)} />
      <MobileNavigation />
    </div>
    </ProtectedVault>
  );
};

export default Settings;
