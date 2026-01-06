import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';

const BlogPage = () => {
  return (
    <div className="bg-white flex flex-col">
      <LandingHeader />
      
      <div className="min-h-screen px-4 py-40">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black leading-tight">
              Blog<br />
              <span className="text-gray-400">News & Insights</span>
            </h1>
            <p className="mt-6 text-base font-normal tracking-tighter text-gray-500">
              Stay updated with the latest AI trends, product news, and industry insights from the Cyrenza team.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default BlogPage;
