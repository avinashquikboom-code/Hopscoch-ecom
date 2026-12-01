'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CONTACT_INFO } from '@/constants';
import { PageHero } from '@/components/common/PageHero';
import { Mail, Phone, MapPin } from 'lucide-react';

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = (data: ContactFormData) => {
    console.log('Form submitted:', data);
    // Handle form submission
  };

  return (
    <div className="min-h-screen pb-10 font-sans">
      <PageHero kicker="Contact" title="Say hello!" blurb="Questions about an order, sizes or anything else? Drop us a message." emoji="💬" swatch="mint" />

      <div className="container mx-auto px-4 sm:px-6 md:px-12 mt-8 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6">
        {/* Contact Form */}
        <Card>
          <CardHeader>
            <CardTitle>Send us a message</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="Your name"
                  {...register('name')}
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  placeholder="How can we help?"
                  {...register('subject')}
                />
                {errors.subject && (
                  <p className="text-sm text-red-500">{errors.subject.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  placeholder="Your message..."
                  rows={5}
                  {...register('message')}
                />
                {errors.message && (
                  <p className="text-sm text-red-500">{errors.message.message}</p>
                )}
              </div>

              <Button type="submit" size="lg" className="w-full">
                Send message
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Reach us directly</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 shrink-0 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center"><Mail className="w-5 h-5" /></span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-gray-500">Email</p>
                  <a href={`mailto:${CONTACT_INFO.EMAIL}`} className="font-bold text-gray-900 dark:text-white hover:text-brand-700 dark:hover:text-brand-300 transition-colors">{CONTACT_INFO.EMAIL}</a>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-11 h-11 shrink-0 rounded-2xl bg-mint-100 text-mint-700 flex items-center justify-center"><Phone className="w-5 h-5" /></span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-gray-500">Phone</p>
                  <a href={`tel:${CONTACT_INFO.PHONE.replace(/\s+/g, '')}`} className="font-bold text-gray-900 dark:text-white hover:text-brand-700 dark:hover:text-brand-300 transition-colors font-semibold">{CONTACT_INFO.PHONE}</a>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-11 h-11 shrink-0 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center"><MapPin className="w-5 h-5" /></span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-gray-500">Address</p>
                  <p className="text-gray-600 dark:text-gray-400">{CONTACT_INFO.ADDRESS}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Business hours</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200">
                <div className="flex justify-between">
                  <span>Monday - Friday</span>
                  <span>9:00 AM - 6:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Saturday</span>
                  <span>10:00 AM - 4:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Sunday</span>
                  <span>Closed</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
