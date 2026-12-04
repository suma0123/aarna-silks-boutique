import { db, withTransaction } from './index.js';
import { config } from '../config.js';
import { hashPassword } from '../utils/auth.js';

export function seedDatabase() {
  if (!config.publicShareMode || config.demoAdminEnabled) {
    const existingAdmin = db
      .prepare('SELECT id FROM admin_users WHERE email = ?')
      .get(config.adminEmail);

    if (existingAdmin && config.demoAdminEnabled) {
      db.prepare('UPDATE admin_users SET name = ?, password_hash = ?, role = ? WHERE id = ?').run(
        'Aarna Silks Demo Curator',
        hashPassword(config.adminPassword),
        'ADMIN',
        existingAdmin.id
      );
    } else if (!existingAdmin) {
      db.prepare(
        'INSERT INTO admin_users (email, name, password_hash, role) VALUES (?, ?, ?, ?)'
      ).run(config.adminEmail, 'Aarna Silks Curator', hashPassword(config.adminPassword), 'ADMIN');
    }
  }

  // Seed default store settings if missing
  const defaultSettings = {
    store_name: 'Aarna Silks',
    whatsapp_number: config.whatsappNumber,
    store_email: config.storeEmail,
    store_phone: config.storePhone,
    store_address: config.storeAddress,
    instagram_handle: config.instagramHandle,
    shipping_fee: '0',
    announcement_text: 'PREPAID ORDERS ONLY  •  SECURE CHECKOUT',
    footer_announcement: 'Prepaid orders only • No returns or exchanges'
  };

  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)'
  );
  for (const [k, v] of Object.entries(defaultSettings)) {
    insertSetting.run(k, v);
  }

  // Seed categories & products only if categories table is empty
  const categoryCount = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;
  if (categoryCount > 0) return;

  withTransaction(() => {
    const insertCategory = db.prepare(
      'INSERT INTO categories (name, slug, description, image_url, display_order) VALUES (?, ?, ?, ?, ?)'
    );

    const catSilk = insertCategory.run(
      'Silk Sarees',
      'silk-sarees',
      'Pure mulberry Kanchipuram and heritage Banarasi silk drapes woven with intricate gold zari.',
      '/images/categories/silk-sarees.jpg',
      1
    ).lastInsertRowid;

    const catCotton = insertCategory.run(
      'Cotton Sarees',
      'cotton-sarees',
      'Breathable handloom linen and heirloom cotton weaves accented with refined zari borders.',
      '/images/categories/cotton-sarees.jpg',
      2
    ).lastInsertRowid;

    const catWedding = insertCategory.run(
      'Wedding Collection',
      'wedding-collection',
      'Regal bridal Banarasi and Kanchipuram heirloom sarees crafted for sacred wedding ceremonies.',
      '/images/categories/wedding-collection.jpg',
      3
    ).lastInsertRowid;

    const catDesigner = insertCategory.run(
      'Designer Sarees',
      'designer-sarees',
      'Contemporary couture drapes enriched with hand-embroidered zardozi, resham, and scalloped edges.',
      '/images/categories/designer-sarees.jpg',
      4
    ).lastInsertRowid;

    const insertProduct = db.prepare(`
      INSERT INTO products (
        category_id, name, slug, sku, price, compare_at_price, description,
        fabric_details, weave_type, length_details, blouse_piece, care_instructions,
        available_colors, stock, is_new_arrival, is_featured
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertImage = db.prepare(
      'INSERT INTO product_images (product_id, image_url, alt_text, sort_order) VALUES (?, ?, ?, ?)'
    );

    const products = [
      {
        categoryId: catSilk,
        name: 'Kanchipuram Silk Saree',
        slug: 'kanchipuram-silk-saree',
        sku: 'ARN-KNC-001',
        price: 2499,
        compareAtPrice: 3199,
        description:
          'Woven by master artisans in rich deep maroon mulberry silk, this timeless Kanchipuram saree features an authentic korvai antique gold zari temple border and opulent pallu designed for festive celebrations and heirloom gifting.',
        fabricDetails: 'Pure Mulberry Kanchipuram Silk Blend with Tested Antique Gold Zari',
        weaveType: 'Traditional Korvai Handloom Weave',
        lengthDetails: '6.3 meters (5.5m saree + 0.8m unstitched matching blouse piece)',
        blousePiece: 'Included – Rich maroon unstitched silk blouse with gold zari sleeve border',
        careInstructions: 'Dry clean only. Refold every 3 months and store in breathable cotton muslin.',
        colors: ['Deep Maroon', 'Royal Crimson', 'Temple Burgundy'],
        stock: 14,
        isNewArrival: 1,
        isFeatured: 1,
        images: [
          {
            url: '/images/products/kanchipuram-main.jpg',
            alt: 'Kanchipuram Silk Saree full heritage palace drape'
          },
          {
            url: '/images/products/kanchipuram-drape.jpg',
            alt: 'Kanchipuram Silk Saree close-up waist and shoulder drape'
          },
          {
            url: '/images/products/kanchipuram-zari.jpg',
            alt: 'Kanchipuram Silk Saree antique gold temple zari border detail'
          }
        ]
      },
      {
        categoryId: catCotton,
        name: 'Linen Cotton Saree',
        slug: 'linen-cotton-saree',
        sku: 'ARN-LIN-002',
        price: 3899,
        compareAtPrice: 4499,
        description:
          'Effortlessly poised for sunlit daytime gatherings and intimate ceremonies, our ivory-sandalwood Linen Cotton Saree showcases an airy handwoven slub texture framed by an understated antique gold zari selvedge border.',
        fabricDetails: '100% Pure European Flax Linen & Combed Handloom Cotton',
        weaveType: 'Artisanal Slub Handloom Weave with Tissue Zari Selvedge',
        lengthDetails: '6.3 meters (5.5m saree + 0.8m unstitched contrast blouse piece)',
        blousePiece: 'Included – Ivory linen-cotton blouse piece with antique gold zari trim',
        careInstructions: 'Gentle dry clean or cold hand wash separately in mild organic wash.',
        colors: ['Warm Ivory', 'Sandalwood Cream', 'Ecru Gold'],
        stock: 11,
        isNewArrival: 1,
        isFeatured: 1,
        images: [
          {
            url: '/images/products/linen-cotton-main.jpg',
            alt: 'Linen Cotton Saree draped in sunlit heritage courtyard'
          },
          {
            url: '/images/products/linen-cotton-detail.jpg',
            alt: 'Linen Cotton Saree folded showing pure linen slub texture'
          },
          {
            url: '/images/products/linen-cotton-border.jpg',
            alt: 'Linen Cotton Saree close-up of woven antique gold zari border'
          }
        ]
      },
      {
        categoryId: catWedding,
        name: 'Wedding Silk Saree',
        slug: 'wedding-silk-saree',
        sku: 'ARN-WED-003',
        price: 5499,
        compareAtPrice: 6899,
        description:
          'Crafted for auspicious bridal moments, this regal crimson-burgundy Wedding Silk Saree shimmers with all-over antique gold floral kadhua brocade motifs and a grand scalloped pallu steeped in Banarasi and heritage palace artistry.',
        fabricDetails: 'Heavyweight Pure Katan Silk Blend with Intricate Gold Zari Brocade',
        weaveType: 'Kadhua Floral Jangla Brocade Weave',
        lengthDetails: '6.4 meters (5.5m saree + 0.9m ornate unstitched bridal blouse piece)',
        blousePiece: 'Included – Coordinating crimson silk blouse with woven zari sleeve motifs',
        careInstructions: 'Dry clean only. Avoid direct perfume contact on zari threads.',
        colors: ['Bridal Crimson', 'Sindoor Maroon', 'Wine Gold'],
        stock: 7,
        isNewArrival: 1,
        isFeatured: 1,
        images: [
          {
            url: '/images/products/wedding-silk-main.jpg',
            alt: 'Wedding Silk Saree full bridal portrait in palace hall'
          },
          {
            url: '/images/products/wedding-silk-drape.jpg',
            alt: 'Wedding Silk Saree ornate bridal kadhua brocade drape'
          },
          {
            url: '/images/products/wedding-silk-brocade.jpg',
            alt: 'Wedding Silk Saree close-up of gold floral brocade pallu'
          }
        ]
      },
      {
        categoryId: catDesigner,
        name: 'Designer Embroidery Saree',
        slug: 'designer-embroidery-saree',
        sku: 'ARN-DES-004',
        price: 6999,
        compareAtPrice: 8499,
        description:
          'A showstopping evening couture silhouette in deep wine-burgundy silk organza, adorned with meticulous hand-worked antique gold zardozi florals, delicate resham threadwork, and a signature scalloped border.',
        fabricDetails: 'Pure Viscose Silk Organza with Handcrafted Zardozi & Resham Embroidery',
        weaveType: 'Artisanal Hand-Embroidered Scalloped Zardozi Craft',
        lengthDetails: '6.3 meters (5.5m saree + 0.8m embroidered unstitched designer blouse)',
        blousePiece: 'Included – Wine silk blouse fabric with matching gold zardozi neckline border',
        careInstructions: 'Specialist dry clean only. Store flat wrapped in acid-free tissue.',
        colors: ['Wine Burgundy', 'Plum Maroon', 'Antique Rose Wine'],
        stock: 6,
        isNewArrival: 1,
        isFeatured: 1,
        images: [
          {
            url: '/images/products/designer-embroidery-main.jpg',
            alt: 'Designer Embroidery Saree with scalloped gold zardozi border'
          },
          {
            url: '/images/products/designer-embroidery-drape.jpg',
            alt: 'Designer Embroidery Saree editorial palace silhouette'
          },
          {
            url: '/images/products/designer-embroidery-detail.jpg',
            alt: 'Designer Embroidery Saree macro detail of hand zardozi vine work'
          }
        ]
      },
      {
        categoryId: catSilk,
        name: 'Royal Maroon Zari Silk Saree',
        slug: 'royal-maroon-zari-silk-saree',
        sku: 'ARN-SLK-005',
        price: 4299,
        compareAtPrice: 4999,
        description:
          'Lustrous heirloom maroon silk accented by wide antique gold peacock-and-lotus temple borders that drape with fluid elegance for weddings, receptions, and classical festivities.',
        fabricDetails: 'Rich Kanchipuram Silk with Pure-Look Tested Gold Zari',
        weaveType: 'Double-Warp Korvai Zari Weave',
        lengthDetails: '6.3 meters (including 0.8m unstitched blouse piece)',
        blousePiece: 'Included – Deep maroon silk blouse piece with zari border',
        careInstructions: 'Dry clean only. Iron on low reverse heat.',
        colors: ['Temple Maroon', 'Deep Garnet'],
        stock: 9,
        isNewArrival: 0,
        isFeatured: 1,
        images: [
          {
            url: '/images/products/kanchipuram-drape.jpg',
            alt: 'Royal Maroon Zari Silk Saree front drape'
          },
          {
            url: '/images/products/kanchipuram-zari.jpg',
            alt: 'Royal Maroon Zari Silk Saree gold temple border close-up'
          }
        ]
      },
      {
        categoryId: catCotton,
        name: 'Terracotta Border Handloom Cotton Saree',
        slug: 'terracotta-border-handloom-cotton-saree',
        sku: 'ARN-CTN-006',
        price: 2899,
        compareAtPrice: 3499,
        description:
          'Spun from soft organic cotton yarns in warm cream with delicate pinstripe gold accents and a rich earthy terracotta-rust woven border for graceful all-day comfort.',
        fabricDetails: 'Handspun Bengal Mulmul & Fine Mercersised Handloom Cotton',
        weaveType: 'Traditional Jamdani-Inspired Selvedge Weave',
        lengthDetails: '6.3 meters (including 0.8m unstitched matching blouse piece)',
        blousePiece: 'Included – Terracotta & cream striped handloom cotton blouse piece',
        careInstructions: 'Hand wash gently in cold water with mild detergent; dry in shade.',
        colors: ['Cream & Terracotta', 'Warm Sand'],
        stock: 16,
        isNewArrival: 0,
        isFeatured: 0,
        images: [
          {
            url: '/images/products/cotton-terracotta-main.jpg',
            alt: 'Terracotta Border Handloom Cotton Saree model drape'
          },
          {
            url: '/images/products/cotton-terracotta-detail.jpg',
            alt: 'Terracotta Border Handloom Cotton Saree border weave detail'
          },
          {
            url: '/images/products/linen-cotton-detail.jpg',
            alt: 'Handloom cotton weave texture close-up'
          }
        ]
      },
      {
        categoryId: catWedding,
        name: 'Maharani Bridal Brocade Silk Saree',
        slug: 'maharani-bridal-brocade-silk-saree',
        sku: 'ARN-WED-007',
        price: 8999,
        compareAtPrice: 10999,
        description:
          'Our signature bridal heirloom featuring dense floral gold brocade woven across rich burgundy silk, designed to radiate royal heritage grandeur on wedding pheras and grand receptions.',
        fabricDetails: 'Pure Banarasi Silk with Dense Antique Gold Kadhua Zari',
        weaveType: 'Heirloom Handloom Jangla Brocade',
        lengthDetails: '6.4 meters (including 0.9m rich zari bridal blouse piece)',
        blousePiece: 'Included – Brocade-bordered burgundy bridal blouse piece',
        careInstructions: 'Dry clean only. Wrap individually in pure muslin.',
        colors: ['Maharani Burgundy', 'Royal Ruby'],
        stock: 4,
        isNewArrival: 0,
        isFeatured: 1,
        images: [
          {
            url: '/images/products/wedding-silk-drape.jpg',
            alt: 'Maharani Bridal Brocade Silk Saree royal portrait'
          },
          {
            url: '/images/products/wedding-silk-brocade.jpg',
            alt: 'Maharani Bridal Brocade Silk Saree gold brocade detail'
          }
        ]
      },
      {
        categoryId: catDesigner,
        name: 'Champagne & Plum Zardozi Couture Saree',
        slug: 'champagne-plum-zardozi-couture-saree',
        sku: 'ARN-DES-008',
        price: 7499,
        compareAtPrice: 8999,
        description:
          'Luminous champagne-gold silk tissue paired with a contrasting deep plum-burgundy velveteen zardozi border and intricate floral paisley pallu for cocktail soirées and sangeet nights.',
        fabricDetails: 'Pure Silk Tissue with Deep Plum Velvet & Gold Zardozi Border',
        weaveType: 'Couture Handloom Tissue & Hand Zardozi Embellishment',
        lengthDetails: '6.3 meters (including 0.8m heavily embroidered plum blouse piece)',
        blousePiece: 'Included – Embroidered deep plum silk blouse fabric',
        careInstructions: 'Specialist dry clean only.',
        colors: ['Champagne & Plum', 'Antique Gold & Burgundy'],
        stock: 5,
        isNewArrival: 0,
        isFeatured: 1,
        images: [
          {
            url: '/images/products/designer-champagne-main.jpg',
            alt: 'Champagne & Plum Zardozi Couture Saree portrait'
          },
          {
            url: '/images/products/designer-champagne-detail.jpg',
            alt: 'Champagne & Plum Zardozi Couture Saree floral border detail'
          }
        ]
      }
    ];

    for (const p of products) {
      const result = insertProduct.run(
        p.categoryId,
        p.name,
        p.slug,
        p.sku,
        p.price,
        p.compareAtPrice,
        p.description,
        p.fabricDetails,
        p.weaveType,
        p.lengthDetails,
        p.blousePiece,
        p.careInstructions,
        JSON.stringify(p.colors),
        p.stock,
        p.isNewArrival,
        p.isFeatured
      );
      const productId = result.lastInsertRowid;
      p.images.forEach((img, idx) => {
        insertImage.run(productId, img.url, img.alt, idx);
      });
    }
  });
}
