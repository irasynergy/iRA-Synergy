import { tool } from "ai";
import { z } from "zod";
import {
  searchProductsData,
  getProductDetailsData,
  compareProductsData,
  recommendProductsData,
  listCategoriesData,
  getCompanyInfoData,
} from "@/lib/ai/knowledge";
import { saveAndEmailEnquiry } from "@/lib/ai/enquiry";

export const iraTools = {
  searchProducts: tool({
    description:
      "Search iRA Synergy products strictly within a single matching category by keyword, application, or category. Never returns products from unrelated categories. Use this whenever a user asks what products match a term or wants a list of products in a category.",
    inputSchema: z.object({
      query: z
        .string()
        .describe("Search query in English (translate Hindi/Marathi/Hinglish terms to English keywords when helpful)"),
      category: z
        .string()
        .optional()
        .describe("Optional exact category filter: Smart City, Renewable Energy, Waste Management, Public Health, Fitness, or Education"),
      limit: z.number().int().min(1).max(10).optional().describe("Maximum number of results (default 6)"),
    }),
    execute: async ({ query, category, limit }) => {
      return searchProductsData(query, category, limit ?? 6);
    },
  }),

  getProductDetails: tool({
    description:
      "Get full specifications, features, certifications, description, image, brochure URL, and page URL for a specific iRA Synergy product.",
    inputSchema: z.object({
      slugOrName: z
        .string()
        .describe("Product slug or name, e.g. 'pet-bottle-crusher' or 'Automatic Organic Food Waste Compost Machine'"),
    }),
    execute: async ({ slugOrName }) => {
      const detail = getProductDetailsData(slugOrName);
      if (!detail) {
        return { found: false, message: `No product matched '${slugOrName}'. Try searchProducts.` };
      }
      return { found: true, product: detail };
    },
  }),

  compareProducts: tool({
    description:
      "Compare 2 to 4 iRA Synergy products side-by-side with aligned specifications, certifications, and brochure links.",
    inputSchema: z.object({
      namesOrSlugs: z
        .array(z.string())
        .min(2)
        .max(4)
        .describe("List of 2 to 4 product names or slugs to compare"),
    }),
    execute: async ({ namesOrSlugs }) => {
      const comparison = compareProductsData(namesOrSlugs);
      if (!comparison) {
        return {
          found: false,
          message: "Could not match at least 2 distinct products to compare.",
        };
      }
      return { found: true, comparison };
    },
  }),

  recommendProducts: tool({
    description:
      "Recommend the best iRA Synergy products strictly within the single matching category based on a visitor's use case, sector, waste type, or daily capacity. Never suggest products from unrelated categories.",
    inputSchema: z.object({
      useCase: z.string().describe("Description of what the visitor needs"),
      wasteType: z.string().optional().describe("Optional waste type (e.g., food, biomedical, plastic, municipal, animal)"),
      capacity: z.string().optional().describe("Optional capacity (e.g., 50 kg/day, 500 kg/hr)"),
      sector: z.string().optional().describe("Optional sector (e.g., hospital, school, municipality, hotel, society, CSR)"),
      category: z
        .string()
        .optional()
        .describe("Optional exact category to lock recommendations to: Smart City, Renewable Energy, Waste Management, Public Health, Fitness, or Education"),
    }),
    execute: async ({ useCase, wasteType, capacity, sector, category }) => {
      return recommendProductsData({ useCase, wasteType, capacity, sector, category });
    },
  }),

  listCategories: tool({
    description:
      "List all 6 product categories with counts and example products, plus all 6 turnkey infrastructure solutions.",
    inputSchema: z.object({}),
    execute: async () => {
      return listCategoriesData();
    },
  }),

  getCompanyInfo: tool({
    description:
      "Get verified iRA Synergy company information including office address, phone numbers, WhatsApp, email, GSTIN, PAN, leadership, team, certifications, GeM registration, and flagship projects.",
    inputSchema: z.object({
      topic: z
        .string()
        .optional()
        .describe("Optional focus topic such as 'contact', 'address', 'certifications', 'projects', 'team', or 'gstin'"),
    }),
    execute: async ({ topic }) => {
      return getCompanyInfoData(topic);
    },
  }),

  submitEnquiry: tool({
    description:
      "Submit a product quote or contact enquiry to iRA Synergy (saved to Supabase and emailed to info@irasynergy.com). Only call this after the visitor has provided at least their name and phone number.",
    inputSchema: z.object({
      name: z.string().min(2).describe("Visitor's full name"),
      phone: z.string().min(7).describe("Visitor's phone or WhatsApp number"),
      email: z.string().optional().describe("Visitor's email address if provided"),
      organization: z.string().optional().describe("Company, municipality, hospital, or school name"),
      city: z.string().optional().describe("City or delivery location"),
      product: z.string().optional().describe("Product name they are enquiring about"),
      quantity: z.string().optional().describe("Quantity or required capacity"),
      message: z.string().optional().describe("Any additional details"),
    }),
    execute: async (input) => {
      return saveAndEmailEnquiry({ ...input, source: "iRA Assistant (Gemini Tool)" });
    },
  }),
};
