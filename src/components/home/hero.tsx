import Link from "next/link";
import { Overpass } from "next/font/google";
import { CompanyLink } from "./company-link";
import { PracticeSentence } from "./practice-sentence";
import { Socials } from "../socials";

const overpass = Overpass({ subsets: ["latin"] });

export const Hero = () => {
  return (
    <section
      id='about'
      className='relative isolate mx-auto w-full max-w-5xl scroll-mt-8 pt-24 sm:pt-32 lg:pt-36'
    >
      <div className='relative z-10'>
        <div className='relative'>
          <h1
            className={`${overpass.className} text-[min(2.15rem,calc((100vw-2.5rem)/10))] sm:text-[clamp(2.15rem,5.2vw,4.1rem)] leading-[1.05] tracking-[-0.03em] text-secondary`}
          >
            {/* Fixed breaks keep the headline at three lines on every screen. */}
            <span className='block'>Turning complex</span>
            <span className='block'>problems into</span>
            <span className='block'>products people enjoy</span>
          </h1>
          <Socials size='lg' className='mt-9' />
          <div className='mt-8 h-px max-w-[13rem] bg-light-gray'>
            <div className='h-full w-12 bg-[var(--lemonAccent)]' />
          </div>
        </div>

        <div className='mt-10 space-y-7 text-base leading-7 text-article-color sm:text-lg sm:leading-8'>
          <p>
            I&apos;m a Ghanaian software engineer based in the UK. Presently, I&apos;m a Product
            Engineer at{" "}
            <CompanyLink href='https://www.deciphex.com/'>Deciphex</CompanyLink>
            , where I build interfaces and internal tools for a digital
            pathology platform.
          </p>

          <p>
            Before that, I was one of the founding frontend engineers at{" "}
            <CompanyLink href='https://www.drdogood.health/'>
              DrDoGood
            </CompanyLink>
            , where I helped build a telemedicine platform for virtual
            consultations and appointment scheduling from its early days.
            Earlier, I worked at{" "}
            <CompanyLink href='https://origo-health.com/'>
              Origo Health
            </CompanyLink>
            , building products that help patients find care and book
            medical appointments. After that, I joined{" "}
            <CompanyLink href='https://www.montech.io/'>
              Montech Studios
            </CompanyLink>
            , where I built all kinds of applications for clients, from MVPs
            to full products, across web3, fintech, and edtech.
          </p>

          <p>
            <PracticeSentence /> What connects it all is taking something
            complicated and making it easy to use. I do my best work where
            product thinking, technical architecture, and developer experience
            meet, and I care about software that&apos;s fast, reliable, and easy
            for the next engineer to pick up.
          </p>

          <p>
            I&apos;m currently doing a deep dive into AI engineering. I&apos;m
            building agents, experimenting with retrieval and evals, and
            learning what it takes to get LLM features working reliably in
            production.
          </p>

          <p>
            When I&apos;m not doing geeky stuff, I enjoy{" "}
            <Link href='/photos' className='font-semibold text-lighter-gray underline decoration-[var(--lemonAccent)] decoration-2 underline-offset-4 transition-colors hover:decoration-secondary'>
              taking photos
            </Link>
            . If you&apos;re into technical articles, head over to{" "}
            <Link href='/blog' className='font-semibold text-lighter-gray underline decoration-[var(--lemonAccent)] decoration-2 underline-offset-4 transition-colors hover:decoration-secondary'>
              my blog
            </Link>
            . I hope you enjoy your stay here!
          </p>
        </div>
      </div>
    </section>
  );
};
