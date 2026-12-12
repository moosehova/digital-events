import { CalendarHeart, Gift, Images, MapPin, MailCheck, Timer } from "lucide-react";
import { container, eyebrow, h2, lead, serif } from "@/lib/ui";
import { PhoneFrame, ScaledScreen } from "@/components/invite/phone";
import { couples, themes } from "@/components/invite/themes";

const features = [
  { icon: CalendarHeart, title: "Your invite page", text: "Your names, story, date and wording on a page made to feel like you." },
  { icon: MailCheck, title: "RSVPs in one tap", text: "Guests reply Attending, Maybe or Can't, and you see the list fill up." },
  { icon: MapPin, title: "Venue and directions", text: "A map to the church and the reception, so nobody gets lost." },
  { icon: Timer, title: "Live countdown", text: "Days, hours and minutes to the big day, ticking on every card." },
  { icon: Images, title: "Photo gallery", text: "Your pre-wedding shoot, shown off before the day itself." },
  { icon: Gift, title: "Gifts and mobile money", text: "Share a wishlist or Airtel and MTN numbers, without the awkward ask." },
];

export function Features() {
  return (
    <section id="cards" className="scroll-mt-20 py-24 sm:py-32">
      <div className={`${container} grid items-center gap-16 lg:grid-cols-[1fr_340px] lg:gap-20`}>
        <div>
          <p className={eyebrow}>Inside every card</p>
          <h2 className={`${h2} mt-3 max-w-xl`}>More than a pretty invite.</h2>
          <p className={`${lead} mt-5 max-w-lg`}>
            A Digital Events card is a little website for your wedding. Guests open one link and find everything: when, where, what to wear and how to reply.
          </p>
          <div className="mt-12 grid gap-x-8 gap-y-9 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#f3d9df] text-[#5b2160]">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className={`${serif} text-2xl font-semibold leading-tight text-[#2d1431]`}>{title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-[#8e7a80]">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative">
          <div className="absolute inset-x-0 top-10 -z-0 mx-auto h-[420px] w-[420px] max-w-full rounded-full bg-[radial-gradient(circle,#f3cfd8,transparent_65%)]" />
          <div className="relative">
            <PhoneFrame className="mx-auto w-[280px]"><ScaledScreen t={themes[0]} c={couples[0]} autoScroll /></PhoneFrame>
            <p className="mt-5 text-center text-xs text-[#8e7a80]">Sample invitation</p>
          </div>
        </div>
      </div>
    </section>
  );
}
