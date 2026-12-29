import type { Metadata } from "next";

import { OpenChatButton } from "@/components/chat/open-chat-button";
import { ContactSection } from "@/components/forms/contact-section";
import { CourseRows } from "@/components/sections/course-rows";
import { Hero } from "@/components/sections/hero";
import { PhotoServices } from "@/components/sections/photo-services";
import { PhotoStrip } from "@/components/sections/photo-strip";
import { Software } from "@/components/sections/software";
import { Stories } from "@/components/sections/stories";
import { Testimonials } from "@/components/sections/testimonials";
import {
  getCourses,
  getHomepage,
  getPhotoCategories,
  getPhotoPackages,
  getProjects,
  getSoftwareServices,
  getTestimonials,
} from "@/lib/strapi/content";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Every section hides itself while its content is empty in Strapi. */
export default async function HomePage() {
  const [home, categories, packages, courses, services, projects, testimonials] =
    await Promise.all([
      getHomepage(),
      getPhotoCategories(),
      getPhotoPackages(),
      getCourses(),
      getSoftwareServices(),
      getProjects(),
      getTestimonials(),
    ]);
  const stories = home?.stories ?? [];
  const strip = home?.photoStrip ?? [];

  return (
    <>
      <Hero slides={home?.heroSlides ?? []} />
      {stories.length > 0 && <Stories greeting={home?.greeting} stories={stories} />}
      {categories.length > 0 && (
        <PhotoServices
          tagline={home?.photoTagline}
          categories={categories}
          hasPrices={packages.length > 0}
        />
      )}
      {courses.length > 0 && <CourseRows intro={home?.courseIntro} courses={courses} />}
      {services.length > 0 && <Software services={services} project={projects[0]} />}
      {testimonials.length > 0 && <Testimonials items={testimonials} />}
      {strip.length > 0 && <PhotoStrip photos={strip} />}
      <ContactSection id="lien-he" title="Kể mình nghe bạn cần gì">
        <p>
          Để lại thông tin, mình sẽ gọi hoặc nhắn Zalo lại. Nếu muốn hỏi trước,
          bạn hỏi ngay trong khung chat.
        </p>
        <OpenChatButton>Hỏi trong khung chat</OpenChatButton>
      </ContactSection>
    </>
  );
}
