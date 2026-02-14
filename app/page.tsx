'use client'

import { useLanguage } from '@/lib/language-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowRight, Shield, Zap, Users, TrendingUp, Lock, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { LanguageSelector } from '@/components/language-selector'
import { AnimatedBackdrop } from '@/components/animated-backdrop'
import { AnimatedText } from '@/components/animated-text'
import { FloatingCard } from '@/components/floating-card'
import { motion } from 'framer-motion'

export default function Page() {
  const { t, isRTL } = useLanguage()

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: 'easeOut',
      },
    },
  }

  return (
    <main className={`min-h-screen overflow-hidden ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <AnimatedBackdrop />

      {/* Navigation */}
      <motion.nav 
        className="sticky top-0 z-50 border-b border-purple-900/30 bg-slate-900/80 backdrop-blur-md"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <motion.div 
              className="flex items-center gap-2 flex-shrink-0"
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <motion.div 
                className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center text-white font-bold text-sm"
                whileHover={{ rotate: 10, scale: 1.1 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                V
              </motion.div>
              <span className="text-lg sm:text-xl font-bold text-white">Vendo</span>
            </motion.div>
            <div className="flex items-center gap-2 sm:gap-4">
              <LanguageSelector />
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="hidden sm:block">
                <Button variant="ghost" size="sm" className="text-slate-200 hover:text-white hover:bg-purple-700/20" asChild>
                  <Link href="/auth/login">{t('navigation.login')}</Link>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button size="sm" className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-xs sm:text-sm text-white" asChild>
                  <Link href="/auth/signup">{t('navigation.signup')}</Link>
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-32">
        <div className="mx-auto max-w-4xl">
          <motion.div
            className="text-center"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.h1 
              className="text-balance text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-white"
              variants={itemVariants}
            >
              {t('home.hero.title')}
            </motion.h1>
            
            <motion.p 
              className="mt-4 sm:mt-6 text-balance text-base sm:text-lg lg:text-xl text-slate-300"
              variants={itemVariants}
            >
              {t('home.hero.subtitle')}
            </motion.p>
            
            <motion.div 
              className="mt-8 sm:mt-10 flex flex-col gap-3 sm:gap-4 sm:flex-row sm:justify-center"
              variants={itemVariants}
            >
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-sm sm:text-base text-white" asChild>
                  <Link href="/auth/signup">
                    {t('navigation.signup')} <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button className="w-full sm:w-auto bg-purple-600/20 hover:bg-purple-600/30 text-sm sm:text-base text-white border border-purple-500/30" asChild>
                  <a href="#features">{t('home.hero.learnMore')}</a>
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <motion.div
            className="text-center mb-8 sm:mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3 sm:mb-4">{t('home.features.title')}</h2>
            <p className="text-sm sm:text-base lg:text-lg text-slate-300">{t('home.features.subtitle')}</p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
          >
            {[
              { icon: Shield, title: 'home.features.security', desc: 'home.features.securityDesc' },
              { icon: Zap, title: 'home.features.fastTrade', desc: 'home.features.fastTradeDesc' },
              { icon: Users, title: 'home.features.community', desc: 'home.features.communityDesc' },
              { icon: TrendingUp, title: 'home.features.analytics', desc: 'home.features.analyticsDesc' },
              { icon: Lock, title: 'home.features.privacy', desc: 'home.features.privacyDesc' },
              { icon: CheckCircle, title: 'home.features.verification', desc: 'home.features.verificationDesc' },
            ].map((feature, index) => {
              const Icon = feature.icon
              return (
                <FloatingCard key={index} delay={index * 0.1}>
                  <Card className="h-full bg-slate-800/50 border-purple-500/30 hover:border-purple-500/60 hover:shadow-lg transition-all hover:bg-slate-800/70">
                    <CardHeader>
                      <motion.div
                        className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-600/30 to-purple-700/30 flex items-center justify-center mb-4 border border-purple-500/30"
                        whileHover={{ rotate: 5, scale: 1.1 }}
                      >
                        <Icon className="h-6 w-6 text-purple-400" />
                      </motion.div>
                      <CardTitle className="text-white">{t(feature.title)}</CardTitle>
                      <CardDescription className="text-slate-400">{t(feature.desc)}</CardDescription>
                    </CardHeader>
                  </Card>
                </FloatingCard>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* Security Highlights */}
      <section className="relative px-4 py-20 sm:px-6 lg:px-8 bg-gradient-to-r from-purple-900/30 via-slate-900 to-purple-900/30">
        <div className="mx-auto max-w-6xl">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl font-bold text-white mb-4">{t('home.security.title')}</h2>
            <p className="text-xl text-slate-300">{t('home.security.subtitle')}</p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
          >
            {[
              { title: 'home.security.inpdp', desc: 'home.security.inpdpDesc' },
              { title: 'home.security.pciDss', desc: 'home.security.pciDssDesc' },
              { title: 'home.security.aes256', desc: 'home.security.aes256Desc' },
              { title: 'home.security.gdpr', desc: 'home.security.gdprDesc' },
            ].map((item, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ x: 5 }}
              >
                <Card className="bg-slate-800/40 border-purple-500/30 hover:border-purple-500/60 hover:shadow-lg transition-all hover:bg-slate-800/60">
                  <CardHeader>
                    <motion.div
                      className="flex items-start gap-4"
                      whileHover={{ x: 2 }}
                    >
                      <motion.div
                        className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600/30 to-purple-700/30 flex items-center justify-center flex-shrink-0 border border-purple-500/30"
                        whileHover={{ scale: 1.1, rotate: 5 }}
                      >
                        <CheckCircle className="h-5 w-5 text-purple-400" />
                      </motion.div>
                      <div>
                        <CardTitle className="text-lg text-white">{t(item.title)}</CardTitle>
                        <CardDescription className="text-slate-400">{t(item.desc)}</CardDescription>
                      </div>
                    </motion.div>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <motion.div
            className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 via-purple-700 to-purple-800 p-12 text-center text-white"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(139, 92, 246, 0.3), transparent 50%), radial-gradient(circle at 80% 80%, rgba(147, 51, 234, 0.3), transparent 50%)',
              }}
            />

            <motion.div className="relative z-10" variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <motion.h2 
                className="text-4xl font-bold mb-4"
                variants={itemVariants}
              >
                {t('home.cta.title')}
              </motion.h2>
              <motion.p 
                className="text-lg text-purple-100 mb-8"
                variants={itemVariants}
              >
                {t('home.cta.subtitle')}
              </motion.p>
              <motion.div 
                className="mt-8"
                variants={itemVariants}
              >
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button 
                    size="lg" 
                    className="bg-white text-purple-700 hover:bg-slate-100"
                    asChild
                  >
                    <Link href="/auth/signup">
                      {t('home.cta.button')} <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                </motion.div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-purple-900/30 bg-slate-900/50 backdrop-blur-sm px-4 py-12 sm:px-6 lg:px-8">
        <motion.div
          className="mx-auto max-w-6xl"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {[
              { title: 'home.footer.product', items: ['Browse', 'Sell', 'Buy', 'Prices'] },
              { title: 'home.footer.company', items: ['About', 'Blog', 'Careers', 'Contact'] },
              { title: 'home.footer.legal', items: ['Privacy', 'Terms', 'Security', 'Compliance'] },
              { title: 'home.footer.social', items: ['Twitter', 'Discord', 'GitHub', 'LinkedIn'] },
            ].map((col, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.6 }}
              >
                <h4 className="font-semibold text-white mb-4">{t(col.title)}</h4>
                <ul className="space-y-2">
                  {col.items.map((item, i) => (
                    <motion.li 
                      key={i}
                      whileHover={{ x: 5 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
                      <a href="#" className="text-slate-400 hover:text-purple-400 transition-colors">
                        {item}
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          <motion.div
            className="border-t border-purple-900/30 pt-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-center text-slate-400">
              {t('home.footer.copyright')} Vendo {new Date().getFullYear()}
            </p>
          </motion.div>
        </motion.div>
      </footer>
    </main>
  )
}
