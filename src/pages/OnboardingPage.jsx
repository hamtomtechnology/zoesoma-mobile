import { CheckCircle2, ChartNoAxesCombined, ChevronLeft, ChevronRight, Network, ShieldCheck } from 'lucide-react';
import BrandMark from '../components/BrandMark';
import { markOnboardingComplete } from '../services/storage';
import { useRef, useState } from 'react';

const slides = [
  { icon: ChartNoAxesCombined, image: '/onboarding/team-collaboration.png', eyebrow: 'CONNECTED GROWTH', title: 'Build stronger connections.', text: 'Bring members, referrals and community opportunities into one focused workspace built for clear, confident growth.' },
  { icon: Network, image: '/onboarding/project-progress.png', eyebrow: 'PROJECTS WITH PURPOSE', title: 'Move every project forward.', text: 'Track assignments, investments and milestones in one live view, from first approval to measurable progress.' },
  { icon: ShieldCheck, image: '/onboarding/secure-mobile.png', eyebrow: 'SECURE ACCESS', title: 'Everything you need, connected.', text: 'Manage approvals, membership cards, reports and services securely across the Zoe Soma experience.' }
];

export default function OnboardingPage({ onComplete }) {
  const [index, setIndex] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const touchStartX = useRef(null);
  const slide = slides[index];
  const Icon = slide.icon;
  const finish = async () => {
    if (finishing) return;
    setFinishing(true);
    await markOnboardingComplete();
    onComplete();
  };
  const previous = () => setIndex((current) => Math.max(0, current - 1));
  const next = () => {
    if (index < slides.length - 1) setIndex((current) => Math.min(slides.length - 1, current + 1));
    else finish();
  };
  const handleTouchStart = (event) => {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (event) => {
    if (touchStartX.current === null || finishing) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const distance = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(distance) < 48) return;
    if (distance < 0) next();
    else previous();
  };
  return <main className="onboarding-page" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}><header className="onboarding-brand"><BrandMark compact /><span>ZOESOMA</span></header><section className="onboarding-card"><div className="onboarding-visual" key={index}><img src={slide.image} alt="" /><div className="onboarding-visual__wash" /><div className="onboarding-visual__curve onboarding-visual__curve--one" /><div className="onboarding-visual__curve onboarding-visual__curve--two" /><span className="onboarding-visual__mark"><Icon size={21} /></span></div><div className="onboarding-copy"><p className="eyebrow">{slide.eyebrow}</p><h1>{slide.title}</h1><p>{slide.text}</p></div><div className="onboarding-controls"><div className="onboarding-progress" aria-label={`Onboarding step ${index + 1} of ${slides.length}`}>{slides.map((_, step) => <button key={step} className={step === index ? 'is-active' : ''} onClick={() => setIndex(step)} aria-current={step === index ? 'step' : undefined} aria-label={`Go to step ${step + 1}`} />)}</div><div className="onboarding-navigation"><button className="onboarding-nav onboarding-prev" onClick={previous} disabled={index === 0} aria-label="Previous onboarding screen"><ChevronLeft size={23} /></button><button className="onboarding-nav onboarding-next" onClick={next} disabled={finishing} aria-label={index === slides.length - 1 ? 'Choose a role' : 'Next onboarding screen'}><ChevronRight size={23} /></button></div>{index === slides.length - 1 && <button className="onboarding-continue" onClick={finish} disabled={finishing}>{finishing ? 'Opening role selection…' : 'Continue to role selection'} <ChevronRight size={18} /></button>}</div></section><footer className="onboarding-footer"><CheckCircle2 size={15} /> Secure access for every Zoe Soma role</footer></main>;
}
