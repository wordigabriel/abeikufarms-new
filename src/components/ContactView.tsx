import React, { useState } from 'react';
import { Mail, Phone, MapPin, MessageSquare, Send, CheckCircle, Smartphone } from 'lucide-react';

export default function ContactView() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setSubmitting(true);
    // Simulate API storage delay
    setTimeout(() => {
      setSuccess(true);
      setSubmitting(false);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    }, 1500);
  };

  const openWhatsApp = () => {
    // Open standard WhatsApp chat with custom greeting template
    const text = encodeURIComponent("Hello Abeiku Farms! I am interested in placing a fresh farm order and would like to speak to customer support.");
    window.open(`https://wa.me/233244567890?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-12 pb-20 animate-in fade-in duration-200" id="contact-view-container">
      {/* Intro section heading */}
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <span className="text-xs uppercase font-extrabold tracking-widest text-[#0B5D1E] bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full inline-block">
          Customer Service Hub
        </span>
        <h1 className="text-3xl md:text-4xl font-heading font-black text-gray-900">How Can We Support You?</h1>
        <p className="text-sm text-gray-500 leading-relaxed">
          Need custom wholesale packaging quantities, delivery slot alterations, or payment confirmations? Drop our support desk a message and receive responses in under 15 minutes!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Left column: Contact info and Google Map mock embed */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-3xs space-y-4">
            <h3 className="font-heading font-bold text-lg text-gray-800">Support Desk Contacts</h3>
            
            <div className="space-y-3.5 text-xs text-gray-600">
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-[#0B5D1E] shrink-0 mt-0.5" />
                <span>Nii Kojo Armah Crescent, Spintex Road, Accra, Ghana</span>
              </div>

              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-[#0B5D1E] shrink-0" />
                <span>+233 (0) 24 456 7890 / +233 (0) 50 123 4567</span>
              </div>

              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-[#0B5D1E] shrink-0" />
                <span>orders@abeikufarms.com</span>
              </div>
            </div>
          </div>

          {/* WhatsApp Quick chat banner card */}
          <div className="bg-emerald-950 text-white rounded-2xl p-6 border border-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400">Instant Help</span>
              <h4 className="font-heading font-bold text-base">Direct Chat WhatsApp Line</h4>
              <p className="text-xs text-emerald-200/80 leading-relaxed">
                Connect directly with our delivery dispatchers and receive real-time updates.
              </p>
            </div>
            <button
              onClick={openWhatsApp}
              className="px-5 py-3 bg-[#0B5D1E] text-white hover:bg-[#084516] border border-emerald-700/50 text-xs font-bold rounded-xl shadow-md transition-colors cursor-pointer shrink-0 flex items-center justify-center space-x-2"
            >
              <Smartphone className="w-4 h-4" />
              <span>Open WhatsApp</span>
            </button>
          </div>

          {/* Elegant mock Google Map placeholder */}
          <div className="bg-gray-100 border border-gray-200 rounded-2xl h-56 relative overflow-hidden flex items-center justify-center">
            <div className="absolute inset-0 z-0">
              <img
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&auto=format&fit=crop&q=80"
                className="w-full h-full object-cover opacity-20 filter grayscale"
                alt="Ghana Map layout"
              />
            </div>
            <div className="relative z-10 text-center p-6 space-y-2 max-w-sm">
              <MapPin className="w-8 h-8 text-[#0B5D1E] mx-auto animate-bounce" />
              <h4 className="font-heading text-sm font-bold text-gray-800">Abeiku Farms Spintex HQ Office</h4>
              <p className="text-[10.5px] text-gray-500 leading-relaxed">
                Nii Kojo Armah Crescent, Accra. Click for Google Maps directions. Pickups available Mon - Sat, 8AM - 5PM.
              </p>
            </div>
          </div>
        </div>

        {/* Right column: Interactive support ticket messaging form */}
        <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-150 shadow-xs space-y-6">
          <div className="space-y-1">
            <h3 className="font-heading font-bold text-xl text-gray-800">Send an Inquiry Ticket</h3>
            <p className="text-xs text-gray-400">Fill in details and receive responses inside your communication feeds.</p>
          </div>

          {success ? (
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-6 text-center space-y-3 animate-in zoom-in-95 duration-200">
              <CheckCircle className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="font-bold text-sm text-gray-800">Inquiry Logged successfully!</h4>
              <p className="text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
                Thank you. Your support ticket has been registered. Our Spintex logistics dispatcher will contact you shortly.
              </p>
              <button
                onClick={() => setSuccess(false)}
                className="px-4 py-2 bg-emerald-100 text-[#0B5D1E] hover:bg-[#0B5D1E] hover:text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
              >
                File Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
              <div className="space-y-1">
                <label className="font-bold text-gray-700">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ama Serwaa"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#0B5D1E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="ama@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-700">Phone Contact (Optional)</label>
                  <input
                    type="tel"
                    placeholder="+233 24 123 4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-700">Message Inquiry Details *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tell us what you would like to request or change inside your farm orders..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-[#0B5D1E] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-[#0B5D1E] hover:bg-[#084516] text-white font-bold rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center space-x-2 disabled:bg-gray-200"
              >
                {submitting ? (
                  <span>Logging Support ticket...</span>
                ) : (
                  <>
                    <span>Transmit Message</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
