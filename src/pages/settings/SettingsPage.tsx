import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Building2, Globe, Mail, Phone, Search, Bell, Save } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FormField, FormTextarea, FormToggle } from '@/components/forms/FormComponents';
import { useToast } from '@/store/ToastContext';

const tabs = [
  { id: 'company',  label: 'Company',      icon: Building2 },
  { id: 'contact',  label: 'Contact Info', icon: Phone },
  { id: 'seo',      label: 'SEO',          icon: Search },
  { id: 'notifications', label: 'Notifications', icon: Bell },
] as const;

type Tab = typeof tabs[number]['id'];

export default function SettingsPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<Tab>('company');
  const [saving, setSaving] = useState(false);
  const [emailNotif, setEmailNotif] = useState(true);
  const [newInquiryNotif, setNewInquiryNotif] = useState(true);
  const [applicantNotif, setApplicantNotif] = useState(true);
  const [weeklyReport, setWeeklyReport] = useState(false);

  const company = useForm({ defaultValues: {
    companyName: 'MediSource Global Distribution LLC',
    tagline: 'Premier Healthcare Distribution Partner',
    description: 'Your trusted partner in pharmaceutical and medical supply distribution across 18 countries.',
    founded: '1999',
    employees: '500+',
    countries: '18',
  }});

  const contact = useForm({ defaultValues: {
    phone: '+971 4 362 1900',
    email: 'info@medisource-global.com',
    address: 'Dubai Healthcare City, Phase 2, Building 64',
    city: 'Dubai',
    country: 'United Arab Emirates',
    mapEmbed: 'https://maps.google.com/?q=Dubai+Healthcare+City',
  }});

  const seo = useForm({ defaultValues: {
    metaTitle: 'MediSource Global — Premier Medical Distribution Company',
    metaDescription: 'MediSource Global is your premier pharmaceutical and medical distribution partner across 18 countries in the MENA region and beyond.',
    keywords: 'medical distribution, pharmaceutical distribution, healthcare supply, MENA',
    ogTitle: 'MediSource Global',
    ogDescription: 'Leading medical distribution company',
    analyticsId: 'G-XXXXXXXXXX',
  }});

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    toast.success('Settings saved successfully');
  };

  return (
    <div className="space-y-5">
      <div className="page-header">
        <div><h1 className="page-title">Settings</h1><p className="text-gray-500 text-sm mt-0.5">Manage company profile, contact info, and SEO settings</p></div>
        <Button icon={<Save size={16} />} loading={saving} onClick={handleSave}>Save Changes</Button>
      </div>

      <div className="flex gap-5">
        {/* Tab nav */}
        <div className="w-48 flex-shrink-0">
          <div className="admin-card p-2 space-y-0.5">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
                  activeTab === id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <div className="flex-1 admin-card p-7">
          {activeTab === 'company' && (
            <div className="space-y-5">
              <h2 className="font-heading font-bold text-gray-900 text-lg border-b border-gray-100 pb-3">Company Profile</h2>
              <FormField {...company.register('companyName')} label="Company Name" required />
              <FormField {...company.register('tagline')} label="Tagline" placeholder="Your company tagline" />
              <FormTextarea {...company.register('description')} label="Company Description" rows={4} hint="Shown in footer and about section" />
              <div className="grid grid-cols-3 gap-4">
                <FormField {...company.register('founded')} label="Founded Year" />
                <FormField {...company.register('employees')} label="Employees" />
                <FormField {...company.register('countries')} label="Countries" />
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-5">
              <h2 className="font-heading font-bold text-gray-900 text-lg border-b border-gray-100 pb-3">Contact Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <FormField {...contact.register('phone')} label="Phone Number" type="tel" />
                <FormField {...contact.register('email')} label="Email Address" type="email" />
              </div>
              <FormField {...contact.register('address')} label="Street Address" />
              <div className="grid grid-cols-2 gap-4">
                <FormField {...contact.register('city')} label="City" />
                <FormField {...contact.register('country')} label="Country" />
              </div>
              <FormField {...contact.register('mapEmbed')} label="Google Maps URL" hint="Paste the Google Maps share link here" />
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="space-y-5">
              <h2 className="font-heading font-bold text-gray-900 text-lg border-b border-gray-100 pb-3">SEO Settings</h2>
              <FormField {...seo.register('metaTitle')} label="Meta Title" hint="Recommended: 50-60 characters" />
              <FormTextarea {...seo.register('metaDescription')} label="Meta Description" rows={3} hint="Recommended: 150-160 characters" />
              <FormField {...seo.register('keywords')} label="Keywords" hint="Comma-separated keywords" />
              <div className="grid grid-cols-2 gap-4">
                <FormField {...seo.register('ogTitle')} label="OG Title" hint="Open Graph title for social sharing" />
                <FormField {...seo.register('ogDescription')} label="OG Description" />
              </div>
              <FormField {...seo.register('analyticsId')} label="Google Analytics ID" placeholder="G-XXXXXXXXXX" hint="Leave empty to disable analytics" />
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-5">
              <h2 className="font-heading font-bold text-gray-900 text-lg border-b border-gray-100 pb-3">Notification Preferences</h2>
              <div className="space-y-4">
                <FormToggle label="Email Notifications" hint="Receive admin notifications via email" checked={emailNotif} onChange={setEmailNotif} />
                <FormToggle label="New Inquiry Alerts" hint="Email when a new contact inquiry is submitted" checked={newInquiryNotif} onChange={setNewInquiryNotif} />
                <FormToggle label="Job Applicant Alerts" hint="Email when someone applies to a job post" checked={applicantNotif} onChange={setApplicantNotif} />
                <FormToggle label="Weekly Activity Report" hint="Receive a weekly summary every Monday morning" checked={weeklyReport} onChange={setWeeklyReport} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
