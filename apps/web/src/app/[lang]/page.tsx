import { OpenChatButton } from "@/components/chat/open-chat-button";
import { ContactSection } from "@/components/forms/contact-section";
import { CourseRows } from "@/components/sections/course-rows";
import { Hero } from "@/components/sections/hero";
import { PhotoServices } from "@/components/sections/photo-services";
import { PhotoStrip } from "@/components/sections/photo-strip";
import { Software } from "@/components/sections/software";
import { Stories } from "@/components/sections/stories";
import { Testimonials } from "@/components/sections/testimonials";
import { PAGES } from "@/i18n/pages";
import { getLang } from "@/i18n/server";
import { pageMetadata } from "@/lib/page-metadata";
import {
  getCourses,
  getHomepage,
  getPhotoCategories,
  getPhotoPackages,
  getProjects,
  getSoftwareServices,
  getTestimonials,
} from "@/lib/strapi/content";

export const generateMetadata = async () => pageMetadata(await getLang(), "/");

/** Every section hides itself while its content is empty in Strapi. */
export default async function HomePage() {
  const lang = await getLang();
  const { home: t } = PAGES[lang];
  const [home, categories, packages, courses, services, projects, testimonials] =
    await Promise.all([
      getHomepage(lang),
      getPhotoCategories(lang),
      getPhotoPackages(lang),
      getCourses(lang),
      getSoftwareServices(lang),
      getProjects(lang),
      getTestimonials(lang),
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
      <ContactSection id="lien-he" title={t.contactTitle}>
        <p>{t.contactText}</p>
        <OpenChatButton>{t.liveChat}</OpenChatButton>
      </ContactSection>
    </>
  );
}
