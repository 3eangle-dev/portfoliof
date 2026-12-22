import { defineCollection, z } from 'astro:content';

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    shortDescription: z.string(),
    description: z.string(),
    category: z.enum(['sewing', 'catering', 'cinema', 'wholesale', 'custom']),
    type: z.enum(['bag', 'glove', 'clothing', 'costume', 'home', 'catering-event', 'catering-contract', 'upcycled', 'custom']),
    clientType: z.enum(['boutique', 'costume', 'interior', 'corporate', 'private', 'nonprofit']),
    mainImage: z.string().optional(),
    gallery: z.array(z.object({
      image: z.string(),
      caption: z.string().optional(),
    })).optional(),
    videoUrl: z.string().url().optional().or(z.literal('')),
    materials: z.array(z.object({ material: z.string() })).optional(),
    techniques: z.array(z.object({ technique: z.string() })).optional(),
    upcycled: z.boolean().default(false),
    wholesale: z.boolean().default(false),
    minOrderQty: z.number().int().positive().optional(),
    leadTime: z.number().int().positive().optional(),
    featured: z.boolean().default(false),
    date: z.string().transform(str => new Date(str)),
    slug: z.string().optional(),
  }),
});

const services = defineCollection({
  type: 'data',
  schema: z.object({
    title: z.string(),
    shortDescription: z.string(),
    category: z.enum(['sewing', 'catering']),
    icon: z.string().optional(),
    features: z.array(z.object({ feature: z.string() })),
    wholesaleInfo: z.string().optional(),
    order: z.number().int().default(0),
  }),
});

const testimonials = defineCollection({
  type: 'data',
  schema: z.object({
    name: z.string(),
    role: z.string(),
    company: z.string().optional(),
    content: z.string(),
    projectType: z.enum(['sewing', 'catering', 'cinema', 'wholesale', 'custom']),
    rating: z.number().min(1).max(5).default(5),
    featured: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    content: z.string(),
  }),
});

export const collections = { projects, services, testimonials, pages };