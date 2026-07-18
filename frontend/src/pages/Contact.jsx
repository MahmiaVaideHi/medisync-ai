import { useState } from "react";
import emailjs from "@emailjs/browser";
import { Mail, Phone, MapPin } from "lucide-react";
import PageLayout from "../components/PageLayout";

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const sendEmail = async (e) => {
    e.preventDefault();

    if (!form.email.includes("@")) {
      alert("Please enter a valid email address.");
      return;
    }

    try {
      await emailjs.send(
        "Gmail",
        "template_7cks0su",
        {
          from_name: form.name,
          from_email: form.email,
          message: form.message,
        },
        "pzRLq5g7ZdtrlLNpd"
      );

      alert("Message sent successfully!");

      setForm({
        name: "",
        email: "",
        message: "",
      });
    } catch (error) {
      console.log(error);
      alert("Failed to send message.");
    }
  };

  return (
    <PageLayout>
      <section className="py-12">
        <h1 className="text-4xl font-extrabold">Contact Us</h1>

        <p className="mt-3 text-slate-600">
          We are here to help you with appointments, accounts, and health
          records.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="card rounded-2xl p-6">
            <Mail className="text-blue-600" />

            <h3 className="mt-4 text-xl font-bold">Email</h3>

            <p className="mt-2 text-slate-600">
              mahmiavaidehi@gmail.com
            </p>
          </div>

          <div className="card rounded-2xl p-6">
            <Phone className="text-blue-600" />

            <h3 className="mt-4 text-xl font-bold">Phone</h3>

            <p className="mt-2 text-slate-600">
              +91 9876543210
            </p>
          </div>

          <div className="card rounded-2xl p-6">
            <MapPin className="text-blue-600" />

            <h3 className="mt-4 text-xl font-bold">Location</h3>

            <p className="mt-2 text-slate-600">
              Panvel, Maharashtra, India
            </p>
          </div>
        </div>

        <form
          onSubmit={sendEmail}
          className="card mt-8 rounded-2xl p-7"
        >
          <h2 className="text-2xl font-bold">
            Send a Message
          </h2>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <input
              type="text"
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              className="input"
              placeholder="Your name"
            />

            <input
              type="email"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
              className="input"
              placeholder="Email address"
            />

            <textarea
              name="message"
              required
              value={form.message}
              onChange={handleChange}
              className="input min-h-[130px] md:col-span-2"
              placeholder="How can we help?"
            />
          </div>

          <button
            type="submit"
            className="btn-primary mt-5 px-7 py-3"
          >
            Submit
          </button>
        </form>
      </section>
    </PageLayout>
  );
}