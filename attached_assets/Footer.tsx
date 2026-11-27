import { Link } from "wouter";
import { Sparkles, Twitter, Instagram, Linkedin, Github } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-card border-t border-white/5 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-2 group cursor-pointer">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-secondary flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-xl tracking-tighter">
                HY<span className="text-primary"> ACADEMY</span>
              </span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed">
              HY ACADEMY يجمع بين أحدث تقنيات التدريب والتطوير والتصميم. مستقبل الإبداع الرقمي يبدأ هنا.
            </p>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-foreground">الخدمات</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/services" className="hover:text-primary transition-colors">مونتاج الفيديو</Link></li>
              <li><Link href="/services" className="hover:text-primary transition-colors">تطوير الويب</Link></li>
              <li><Link href="/services" className="hover:text-primary transition-colors">التصميم الجرافيكي</Link></li>
              <li><Link href="/ai-assistant" className="hover:text-primary transition-colors">استشارة ذكية</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-foreground">الشركة</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/pricing" className="hover:text-primary transition-colors">الأسعار</Link></li>
              <li><Link href="/suggestions" className="hover:text-primary transition-colors">قدم اقتراحك</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">الدعم الفني</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">تواصل معنا</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-6 text-foreground">تواصل معنا</h4>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all duration-300">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all duration-300">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all duration-300">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all duration-300">
                <Github className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} HY ACADEMY. جميع الحقوق محفوظة.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-foreground">سياسة الخصوصية</a>
            <a href="#" className="hover:text-foreground">شروط الخدمة</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
