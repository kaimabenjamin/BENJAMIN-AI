import React, { useState } from 'react';

const FeedbackForm: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      alert('Please enter a message.');
      return;
    }

    const recipient = 'benjakaimax425@gmail.com';
    const subject = `Feedback from Benjamin AI User: ${name || 'Anonymous'}`;
    const body = `Name: ${name || 'Not provided'}\nEmail: ${email || 'Not provided'}\n\nMessage:\n${message}`;

    window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    setSubmitted(true);
    setTimeout(() => {
        setName('');
        setEmail('');
        setMessage('');
        setSubmitted(false);
    }, 5000);
  };

  if (submitted) {
    return (
      <div className="text-center p-4 bg-green-900/50 rounded-lg">
        <h3 className="font-bold text-lg text-green-400">Thank you!</h3>
        <p className="text-gray-300">Your email client should now be open.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-1">
      <h3 className="text-xl font-bold font-orbitron text-green-400 border-b border-green-500/30 pb-2">Feedback Form</h3>
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">Name (Optional)</label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-gray-800 rounded-md border border-gray-600 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500 transition"
          placeholder="Anonymous"
        />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">Email (Optional)</label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full bg-gray-800 rounded-md border border-gray-600 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500 transition"
          placeholder="user@example.com"
        />
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-medium text-gray-300 mb-1">Message</label>
        <textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={5}
          className="w-full bg-gray-800 rounded-md border border-gray-600 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500 transition"
          placeholder="Your feedback, suggestions, or bug reports..."
        />
      </div>
      <button
        type="submit"
        className="w-full p-3 rounded-md bg-green-600 text-white font-bold hover:bg-green-700 disabled:bg-gray-600 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-opacity-75"
      >
        Send via Email Client
      </button>
    </form>
  );
};

export default FeedbackForm;