import Navbar from "@/views/landing-page/Navbar";
import Footer from "@/views/landing-page/Footer";

// The root layout already renders <html> and <body>, so this layout only adds
// the public Navbar and Footer around the page.
export default function HomeLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Navbar />
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer />
    </>
  );
}
