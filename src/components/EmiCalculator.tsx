import { useMemo, useState } from 'react';

interface EmiCalculatorProps {
  defaultPropertyPrice: number;
}

export function EmiCalculator({ defaultPropertyPrice }: EmiCalculatorProps) {
  const [propertyPrice, setPropertyPrice] = useState<number>(defaultPropertyPrice);
  const [downPaymentPct, setDownPaymentPct] = useState<number>(20);
  const [interestRate, setInterestRate] = useState<number>(6.25);
  const [tenureYears, setTenureYears] = useState<number>(25);

  const calculation = useMemo(() => {
    const safePrice = Math.max(0, propertyPrice);
    const downAmount = safePrice * (downPaymentPct / 100);
    const principal = Math.max(0, safePrice - downAmount);
    const monthlyRate = interestRate / 12 / 100;
    const months = tenureYears * 12;

    if (principal === 0 || months === 0) {
      return { principal: 0, monthlyEmi: 0, totalInterest: 0, totalPayable: 0, downAmount };
    }
    if (monthlyRate === 0) {
      return {
        principal,
        monthlyEmi: principal / months,
        totalInterest: 0,
        totalPayable: principal,
        downAmount,
      };
    }

    const factor = Math.pow(1 + monthlyRate, months);
    const monthlyEmi = (principal * monthlyRate * factor) / (factor - 1);
    const totalPayable = monthlyEmi * months;
    const totalInterest = totalPayable - principal;

    return { principal, monthlyEmi, totalInterest, totalPayable, downAmount };
  }, [propertyPrice, downPaymentPct, interestRate, tenureYears]);

  const principalSharePct =
    calculation.totalPayable > 0
      ? Math.round((calculation.principal / calculation.totalPayable) * 100)
      : 100;

  return (
    <div className="bg-white border border-[#E6E2DA] p-6 sm:p-8">
      <h3 className="font-serif text-2xl text-[#142B45]">Mortgage & EMI Estimator</h3>
      <p className="text-sm text-[#252525]/70 mt-1">
        Model monthly financing obligations based on down payment, rate, and loan tenure.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
        <div className="space-y-5">
          <div>
            <div className="flex justify-between text-xs font-medium text-[#252525] mb-1.5">
              <label htmlFor="emi-price">Property Valuation (USD)</label>
              <span className="tabular-nums text-[#142B45]">
                ${propertyPrice.toLocaleString('en-US')}
              </span>
            </div>
            <input
              id="emi-price"
              type="number"
              min={50000}
              step={25000}
              value={propertyPrice}
              onChange={(e) => setPropertyPrice(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D8D3C8] bg-[#F8F7F4] text-[#252525] tabular-nums focus:outline-none focus:border-[#142B45]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-[#252525] mb-1.5">
              <label htmlFor="emi-down">Down Payment ({downPaymentPct}%)</label>
              <span className="tabular-nums text-[#142B45]">
                ${Math.round(calculation.downAmount).toLocaleString('en-US')}
              </span>
            </div>
            <input
              id="emi-down"
              type="range"
              min={5}
              max={60}
              step={5}
              value={downPaymentPct}
              onChange={(e) => setDownPaymentPct(Number(e.target.value))}
              className="w-full accent-[#142B45]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-[#252525] mb-1.5">
                <label htmlFor="emi-rate">Interest Rate (%)</label>
                <span className="tabular-nums text-[#142B45]">{interestRate.toFixed(2)}%</span>
              </div>
              <input
                id="emi-rate"
                type="number"
                min={1}
                max={18}
                step={0.1}
                value={interestRate}
                onChange={(e) => setInterestRate(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4] tabular-nums focus:outline-none focus:border-[#142B45]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-[#252525] mb-1.5">
                <label htmlFor="emi-tenure">Tenure (Years)</label>
                <span className="tabular-nums text-[#142B45]">{tenureYears} yrs</span>
              </div>
              <input
                id="emi-tenure"
                type="number"
                min={5}
                max={35}
                step={1}
                value={tenureYears}
                onChange={(e) =>
                  setTenureYears(Math.min(35, Math.max(1, Number(e.target.value) || 1)))
                }
                className="w-full px-3 py-2 text-sm border border-[#D8D3C8] bg-[#F8F7F4] tabular-nums focus:outline-none focus:border-[#142B45]"
              />
            </div>
          </div>
        </div>

        <div className="bg-[#F8F7F4] border border-[#E6E2DA] p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#252525]/60">
              Estimated Monthly Payment
            </p>
            <p className="font-serif text-3xl sm:text-4xl text-[#142B45] mt-1 tabular-nums">
              ${Math.round(calculation.monthlyEmi).toLocaleString('en-US')}
              <span className="text-sm font-sans font-normal text-[#252525]/65"> / month</span>
            </p>
          </div>

          <div className="mt-6">
            <div className="h-2 w-full bg-[#E6E2DA] overflow-hidden flex">
              <div
                style={{ width: `${principalSharePct}%` }}
                className="bg-[#142B45] h-full"
              />
              <div
                style={{ width: `${100 - principalSharePct}%` }}
                className="bg-[#C5A46D] h-full"
              />
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-[#E6E2DA] text-xs">
              <div>
                <span className="text-[#252525]/60 block">Loan Principal</span>
                <span className="font-semibold text-[#142B45] tabular-nums">
                  ${Math.round(calculation.principal).toLocaleString('en-US')}
                </span>
              </div>
              <div>
                <span className="text-[#252525]/60 block">Total Estimated Interest</span>
                <span className="font-semibold text-[#142B45] tabular-nums">
                  ${Math.round(calculation.totalInterest).toLocaleString('en-US')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
