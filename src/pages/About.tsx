import { Card } from '@/app/components/ui/card';

export function About() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">

        <Card className="p-8">

          {/* Heading */}
          <h1
            className="text-3xl font-bold mb-6"
            style={{ color: 'var(--kinara-brown-primary)' }}
          >
            About Kinara
          </h1>

          {/* Content */}
          <div className="text-gray-700 leading-8 text-justify">

            {/* Image 1 */}
            <img
              src="/img/handloom.jpg"
              alt="Handloom weaving"
              className="w-[260px] float-left mr-6 mb-4 rounded-lg shadow-md"
            />

            <p className="mb-4">
              Kinara is a thoughtfully designed platform that celebrates the beauty, value, and cultural importance of handcrafted and handloom products. 
              In today’s fast-paced world, machine-made fashion dominates the market, often lacking the uniqueness, authenticity, and emotional connection 
              that handmade products offer. Kinara aims to bring back the significance of traditional craftsmanship by creating a digital space where artisans 
              can showcase their work and buyers can discover truly authentic handmade fashion. The platform is built with the vision of connecting skilled 
              artisans with a wider audience, ensuring their talent receives the recognition it deserves.
            </p>

            {/* Image 2 */}
            <img
              src="/img/handloom2.jpg"
              alt="Artisan work"
              className="w-[260px] float-left mr-6 mb-4 rounded-lg shadow-md clear-left"
            />

            <p className="mb-4">
              Handcrafted products are not just garments; they are expressions of culture, identity, and creativity. Every saree, kurti, and lehenga available 
              on Kinara carries the story of the artisan who created it. These products are made with patience, precision, and dedication, often involving 
              techniques that have been passed down through generations. Unlike factory-produced clothing, handcrafted items are unique and rich in detail, 
              reflecting the personal touch of the creator. This individuality makes each product special and valuable in a way that mass-produced items cannot match.
            </p>

            <p className="mb-4">
              One of the most important aspects of handcrafted fashion is its impact on artisan communities. Many skilled craftsmen and weavers struggle to 
              reach larger markets due to limited resources and exposure. Kinara serves as a bridge between these artisans and modern consumers by providing 
              them with an online platform to present and sell their creations. By choosing handcrafted products, customers directly contribute to the livelihood 
              of artisans, helping them sustain their craft and preserve traditional skills that are slowly disappearing in the modern era.
            </p>

            <p>
              In addition to cultural and social value, handcrafted and handloom products also promote sustainability. These products are often made using 
              natural fabrics, traditional dyeing techniques, and eco-friendly processes that minimize harm to the environment. Unlike fast fashion, which 
              encourages excessive consumption and waste, handcrafted fashion supports a more mindful and responsible approach to clothing. Through Kinara, 
              we aim to bring together tradition and technology, creating a meaningful shopping experience while empowering artisans.
            </p>

          </div>

        </Card>

      </div>
    </div>
  );
}