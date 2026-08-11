import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/ContactFeedback.css'

export default function Contact() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    name: 'Rithwik',
    email: 'bodarithwik416@gmail.com',
    subject: 'Order & Shipping Issue',
    message: '',
  })

  const [submitted, setSubmitted] = useState(false)
  const [isSending, setIsSending] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSending(true)

    // Save inquiry to localStorage for record keeping & Admin Dashboard Inbox
    try {
      const existing = JSON.parse(window.localStorage.getItem('serc-contact-submissions') || '[]')
      const newSubmission = {
        id: Date.now(),
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message: formData.message,
        date: new Date().toISOString(),
      }
      window.localStorage.setItem('serc-contact-submissions', JSON.stringify([newSubmission, ...existing]))
      window.dispatchEvent(new CustomEvent('serc-contact-submitted'))
    } catch {
      // fallback
    }

    // Direct Real Email Delivery to rithwikboda340@gmail.com via FormSubmit API
    try {
      await fetch('https://formsubmit.co/ajax/rithwikboda340@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          _subject: `[Paperly Contact] ${formData.subject} - from ${formData.name}`,
          message: formData.message,
          _captcha: 'false',
        }),
      })
    } catch {
      // fallback
    }

    setIsSending(false)
    setSubmitted(true)
    setFormData((prev) => ({ ...prev, message: '' }))

    setTimeout(() => {
      setSubmitted(false)
    }, 6000)
  }

  return (
    <div className="page page-grid">
      <div className="section-heading-row">
        <h1 className="section-title">Contact Us</h1>
      </div>
      <p className="muted" style={{ marginBottom: '1.5rem' }}>
        Have questions about your orders, product recommendations, or platform features? Our support team is ready to assist you.
      </p>

      <div className="contact-grid">
        {/* Left Side: Contact Form */}
        <section className="contact-card-box">
          <h2 className="section-title" style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0 }}>
            Send Us a Message
          </h2>
          <p className="muted" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Fill out the form below to send an email directly to support.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="contact-form-grid">
              <div className="contact-form-group">
                <label htmlFor="contact-name">Your Full Name</label>
                <input
                  type="text"
                  id="contact-name"
                  name="name"
                  className="contact-input"
                  placeholder="e.g. Rithwik"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-form-group">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  type="email"
                  id="contact-email"
                  name="email"
                  className="contact-input"
                  placeholder="e.g. bodarithwik416@gmail.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-form-group full">
                <label htmlFor="contact-subject">Inquiry Subject</label>
                <select
                  id="contact-subject"
                  name="subject"
                  className="contact-select"
                  value={formData.subject}
                  onChange={handleChange}
                >
                  <option value="General Inquiry">General Inquiry</option>
                  <option value="Order & Shipping Issue">Order & Shipping Issue</option>
                  <option value="AI Recommendation Engine">AI Recommendation Engine</option>
                  <option value="Account & Security">Account & Security</option>
                </select>
              </div>

              <div className="contact-form-group full">
                <label htmlFor="contact-message">Message Details</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  className="contact-textarea"
                  placeholder="Type your message or inquiry here..."
                  value={formData.message}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {submitted && (
              <div
                style={{
                  background: '#dcfce7',
                  color: '#15803d',
                  padding: '0.85rem 1.1rem',
                  borderRadius: '14px',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  marginTop: '1rem',
                  border: '1.5px solid #86efac',
                  lineHeight: '1.4',
                }}
              >
                ✓ Thank you! Your message has been sent directly to <strong>rithwikboda340@gmail.com</strong>. We will reply to <strong>{formData.email}</strong> within 24 hours.
              </div>
            )}

            <div className="contact-btn-row">
              <button
                type="button"
                className="contact-go-back-btn"
                onClick={() => navigate(-1)}
              >
                ← Go Back
              </button>
              <button type="submit" className="btn-submit-contact" disabled={isSending}>
                {isSending ? 'Sending Message...' : 'Send Message ➔'}
              </button>
            </div>
          </form>
        </section>

        {/* Right Side: Direct Contact Details */}
        <section className="contact-card-box">
          <h2 className="section-title" style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0 }}>
            Customer Support Info
          </h2>
          <p className="muted" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Reach out directly through any of our support channels.
          </p>

          <div className="contact-info-list">
            <div className="contact-info-item">
              <div className="contact-icon-bubble">📧</div>
              <div>
                <strong style={{ fontSize: '0.95rem' }}>Email Support</strong>
                <div className="muted" style={{ fontSize: '0.82rem', marginTop: '0.15rem' }}>
                  <a
                    href="mailto:rithwikboda340@gmail.com"
                    style={{ color: '#4f7aff', fontWeight: 700, textDecoration: 'none' }}
                  >
                    rithwikboda340@gmail.com
                  </a>
                </div>
              </div>
            </div>

            <div className="contact-info-item">
              <div className="contact-icon-bubble">📞</div>
              <div>
                <strong style={{ fontSize: '0.95rem' }}>Customer Support Phone / Toll-Free</strong>
                <div className="muted" style={{ fontSize: '0.82rem', marginTop: '0.15rem' }}>
                  <a
                    href="tel:63009933175"
                    style={{ color: '#4f7aff', fontWeight: 700, textDecoration: 'none' }}
                  >
                    +91 63009933175
                  </a>{' '}
                  (Mon-Sat, 9 AM - 8 PM)
                </div>
              </div>
            </div>

            <div className="contact-info-item">
              <div className="contact-icon-bubble">📍</div>
              <div>
                <strong style={{ fontSize: '0.95rem' }}>Corporate Office</strong>
                <div className="muted" style={{ fontSize: '0.82rem', marginTop: '0.15rem', lineHeight: '1.4' }}>
                  K L Deemed to be University, Green Fields, Vaddeswaram, Guntur District, Andhra Pradesh, India. Pincode: 522 502.
                </div>
              </div>
            </div>

            <div className="contact-info-item">
              <div className="contact-icon-bubble">💬</div>
              <div>
                <strong style={{ fontSize: '0.95rem' }}>Live AI Agent Chat</strong>
                <div className="muted" style={{ fontSize: '0.82rem', marginTop: '0.15rem' }}>
                  Available 24/7 via the bottom right floating widget
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
