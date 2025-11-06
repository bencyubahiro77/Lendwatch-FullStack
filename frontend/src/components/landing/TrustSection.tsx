import { AnimatedSection } from './AnimatedSection';

const companies = ['ACME Corp', 'TechFlow', 'FinanceHub', 'PayStream', 'LoanPro'];

export function TrustSection() {
  return (
    <AnimatedSection className="py-12 ">
      <div className="container mx-auto px-6 md:px-8 lg:px-12">
        <p className="text-center text-sm text-muted-foreground mb-8">
          Trusted by Over 1,000 Clients Worldwide
        </p>
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-40 dark:opacity-30">
          {companies.map((company) => (
            <div key={company} className="text-2xl font-bold">
              {company}
            </div>
          ))}
        </div>
      </div>
    </AnimatedSection>
  );
}
