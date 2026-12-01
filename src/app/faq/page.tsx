import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { PageHero } from '@/components/common/PageHero';

const faqs = [
  {
    question: "What are your shipping options?",
    answer: "We offer free shipping on orders above ₹499. For orders below ₹499, standard shipping costs ₹49. Express shipping is available for an additional fee."
  },
  {
    question: "What is your return policy?",
    answer: "We offer a 30-day return policy for most items. Products must be unworn, unwashed, and in their original packaging with tags attached."
  },
  {
    question: "How do I track my order?",
    answer: "Once your order is shipped, you will receive an email with a tracking number. You can use this number to track your order on our website or the carrier's website."
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept credit cards, debit cards, UPI, net banking, and cash on delivery (COD) for eligible orders."
  },
  {
    question: "How do I choose the right size?",
    answer: "We provide detailed size charts for each product. You can find the size guide on the product page. If you're unsure, we recommend measuring your child and comparing with our size chart."
  },
  {
    question: "Are your products safe for children?",
    answer: "Yes, all our products are made from child-safe materials and comply with safety standards. We prioritize quality and safety in all our products."
  },
  {
    question: "Can I cancel my order?",
    answer: "Orders can be cancelled within 24 hours of placing them, provided they haven't been shipped yet. Please contact our customer support for cancellation requests."
  },
  {
    question: "Do you offer gift wrapping?",
    answer: "Yes, we offer gift wrapping services for an additional fee. You can select this option during checkout."
  },
  {
    question: "How do I contact customer support?",
    answer: "You can reach our customer support team via email at fashioncityinidia18@gmail.com or call us at +91 96015 11596. Our support team is available 24/7."
  },
  {
    question: "Do you have physical stores?",
    answer: "Currently, we are an online-only store. However, we have easy return options if you're not satisfied with your purchase."
  }
];

export default function FAQPage() {
  return (
    <div className="min-h-screen pb-10 font-sans">
      <PageHero kicker="Help" title="Questions? We've got answers" blurb="Everything you need to know about orders, sizes, delivery and returns." emoji="🙋" swatch="grape" />

      <div className="container mx-auto px-4 sm:px-6 md:px-12 mt-8 max-w-3xl">
        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <details
              key={index}
              className="group bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 rounded-3xl open:border-grape-200 dark:open:border-grape-700 transition-colors"
            >
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none p-5 sm:p-6 [&::-webkit-details-marker]:hidden">
                <span className="font-heading text-lg font-semibold text-gray-900 dark:text-white">{faq.question}</span>
                <span className="w-9 h-9 shrink-0 rounded-full bg-grape-50 dark:bg-grape-700/30 text-grape-600 dark:text-grape-300 flex items-center justify-center group-open:rotate-180 transition-transform">
                  <ChevronDown className="w-4 h-4" />
                </span>
              </summary>
              <p className="px-5 sm:px-6 pb-6 -mt-1 text-gray-600 dark:text-gray-300 leading-relaxed">{faq.answer}</p>
            </details>
          ))}
        </div>

        <div className="mt-10 rounded-[2rem] bg-mint-100 dark:bg-mint-700/20 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-heading text-xl font-semibold text-gray-900 dark:text-white">Still need help?</p>
            <p className="text-sm text-gray-600 dark:text-gray-300">Our team is happy to sort it out.</p>
          </div>
          <Link href="/contact" className="inline-flex items-center justify-center h-12 px-6 rounded-full bg-mint-600 hover:bg-mint-700 text-white font-extrabold text-sm transition-colors">
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
