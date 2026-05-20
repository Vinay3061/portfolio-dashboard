'use client';

import React, { useState, useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  SortingState,
} from '@tanstack/react-table';
import { Stock, SectorSummary } from '@/lib/types';
import { GainLossBadge } from './GainLossBadge';
import { formatINR, formatPercent } from '@/lib/portfolioUtils';
import {
  ChevronDown, ChevronUp, ChevronsUpDown, AlertCircle,
  TrendingUp, TrendingDown,
} from 'lucide-react';

const columnHelper = createColumnHelper<Stock>();


function SortIcon({ isSorted }: { isSorted: false | 'asc' | 'desc' }) {
  if (isSorted === 'asc') return <ChevronUp className="w-3 h-3 inline ml-1 text-indigo-400" />;
  if (isSorted === 'desc') return <ChevronDown className="w-3 h-3 inline ml-1 text-indigo-400" />;
  return <ChevronsUpDown className="w-3 h-3 inline ml-1 text-gray-600" />;
}

function INRCell({ v }: { v: number | null }) {
  if (v === null) return <span className="text-gray-600">—</span>;
  return <span className="font-mono text-gray-300 text-sm">{formatINR(v)}</span>;
}

function NumCell({ v, decimals = 2, prefix = '', suffix = '' }: { v: number | null; decimals?: number; prefix?: string; suffix?: string }) {
  if (v === null) return <span className="text-gray-600">—</span>;
  return <span className="font-mono text-gray-300 text-sm">{prefix}{v.toFixed(decimals)}{suffix}</span>;
}

function PctCell({ v, colored = false }: { v: number | null; colored?: boolean }) {
  if (v === null) return <span className="text-gray-600">—</span>;
  const color = colored ? (v >= 0 ? 'text-emerald-400' : 'text-red-400') : 'text-gray-400';
  return <span className={`text-xs font-medium ${color}`}>{v.toFixed(1)}%</span>;
}

function CMPCell({ value }: { value: number | null }) {
  if (value === null) {
    return (
      <span className="flex items-center gap-1 text-amber-500 text-xs">
        <AlertCircle className="w-3 h-3" /> N/A
      </span>
    );
  }
  return (
    <span className="font-mono font-bold text-white text-sm">
      ₹{value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
    </span>
  );
}


function SectorHeader({ sector }: { sector: SectorSummary }) {
  const [open, setOpen] = useState(true);
  const isUp = sector.totalGainLoss >= 0;

  return (
    <div className="mt-5 mb-1">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between bg-gray-800/90 border border-gray-700/60 rounded-xl px-5 py-3.5 hover:bg-gray-800 transition-colors group"
      >
        <div className="flex items-center gap-3">
          {open
            ? <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
            : <ChevronUp className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
          }
          <span className="text-sm font-bold text-white uppercase tracking-wider">{sector.name}</span>
          <span className="text-xs text-gray-500 bg-gray-700/50 rounded-full px-2.5 py-0.5">
            {sector.stocks.length} stocks
          </span>
          <span className="text-xs text-indigo-400 font-semibold">
            {sector.portfolioPercent.toFixed(1)}% of portfolio
          </span>
        </div>

        <div className="flex items-center gap-8">
          <div className="text-right hidden md:block">
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Invested</p>
            <p className="text-sm font-semibold text-gray-200">{formatINR(sector.totalInvestment)}</p>
          </div>
          <div className="text-right hidden md:block">
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Present Value</p>
            <p className="text-sm font-semibold text-gray-200">
              {sector.totalPresentValue > 0 ? formatINR(sector.totalPresentValue) : '—'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-gray-500 uppercase tracking-wider">Gain / Loss</p>
            <p className={`text-sm font-bold flex items-center gap-1 justify-end ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
              {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {sector.totalPresentValue > 0
                ? `${formatINR(sector.totalGainLoss)} (${formatPercent(sector.gainLossPercent)})`
                : '—'
              }
            </p>
          </div>
        </div>
      </button>

      {open && <SectorTable stocks={sector.stocks} />}
    </div>
  );
}


function buildColumns() {
  return [
    columnHelper.accessor('id', {
      header: '#',
      size: 36,
      cell: (info) => <span className="text-gray-500 text-xs font-medium">{info.getValue()}</span>,
    }),

    columnHelper.accessor('particulars', {
      header: 'Particulars',
      cell: (info) => (
        <div className="min-w-[130px]">
          <p className="font-semibold text-white text-sm leading-tight">{info.getValue()}</p>
          <p className="text-xs text-indigo-400 mt-0.5">{info.row.original.exchange}</p>
        </div>
      ),
    }),

    columnHelper.accessor('purchasePrice', {
      header: 'Buy Price',
      cell: (info) => <NumCell v={info.getValue()} prefix="₹" />,
    }),

    columnHelper.accessor('qty', {
      header: 'Qty',
      cell: (info) => <span className="text-gray-300 text-sm font-semibold">{info.getValue()}</span>,
    }),

    columnHelper.accessor('investment', {
      header: 'Investment',
      cell: (info) => <INRCell v={info.getValue()} />,
    }),

    columnHelper.accessor('portfolioPercent', {
      header: 'Portfolio %',
      cell: (info) => (
        <div className="flex items-center gap-2 min-w-[80px]">
          <div className="flex-1 bg-gray-700 rounded-full h-1.5 overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all"
              style={{ width: `${Math.min(info.getValue(), 100)}%` }}
            />
          </div>
          <span className="text-xs text-gray-400 w-9 text-right">{info.getValue().toFixed(1)}%</span>
        </div>
      ),
    }),

    columnHelper.accessor('cmp', {
      header: 'CMP ↻',
      cell: (info) => <CMPCell value={info.getValue()} />,
    }),

    columnHelper.accessor('presentValue', {
      header: 'Present Value',
      cell: (info) => <INRCell v={info.getValue()} />,
    }),

    columnHelper.accessor('gainLoss', {
      header: 'Gain / Loss',
      cell: (info) => (
        <GainLossBadge value={info.getValue()} percent={info.row.original.gainLossPercent} />
      ),
    }),

    columnHelper.accessor('peRatio', {
      header: 'P/E (TTM)',
      cell: (info) => <NumCell v={info.getValue()} />,
    }),

    columnHelper.accessor('latestEarnings', {
      header: 'EPS (Latest)',
      cell: (info) => <NumCell v={info.getValue()} prefix="₹" />,
    }),

    columnHelper.accessor('marketCap', {
      header: 'Mkt Cap (Cr)',
      cell: (info) => {
        const v = info.getValue();
        if (!v) return <span className="text-gray-600">—</span>;
        return <span className="font-mono text-gray-400 text-xs">₹{v.toLocaleString('en-IN')}</span>;
      },
    }),

    columnHelper.accessor('revenueTTM', {
      header: 'Revenue TTM',
      cell: (info) => <NumCell v={info.getValue()} prefix="₹" />,
    }),

    columnHelper.accessor('ebitdaTTM', {
      header: 'EBITDA TTM',
      cell: (info) => <NumCell v={info.getValue()} prefix="₹" />,
    }),

    columnHelper.accessor('ebitdaPercent', {
      header: 'EBITDA %',
      cell: (info) => <PctCell v={info.getValue()} />,
    }),

    columnHelper.accessor('pat', {
      header: 'PAT (TTM)',
      cell: (info) => <NumCell v={info.getValue()} prefix="₹" />,
    }),

    columnHelper.accessor('patPercent', {
      header: 'PAT %',
      cell: (info) => <PctCell v={info.getValue()} />,
    }),

    columnHelper.accessor('cfoMarch24', {
      header: 'CFO (Mar 24)',
      cell: (info) => {
        const v = info.getValue();
        if (v === null) return <span className="text-gray-600">—</span>;
        const color = v >= 0 ? 'text-emerald-400' : 'text-red-400';
        return <span className={`font-mono text-sm ${color}`}>₹{v.toLocaleString('en-IN')}</span>;
      },
    }),

    columnHelper.accessor('cfo5Years', {
      header: 'CFO (5Y)',
      cell: (info) => <NumCell v={info.getValue()} prefix="₹" />,
    }),

    columnHelper.accessor('freeCashFlow5Years', {
      header: 'FCF (5Y)',
      cell: (info) => {
        const v = info.getValue();
        if (v === null) return <span className="text-gray-600">—</span>;
        const color = v >= 0 ? 'text-emerald-400' : 'text-red-400';
        return <span className={`font-mono text-sm ${color}`}>₹{v.toLocaleString('en-IN')}</span>;
      },
    }),

    columnHelper.accessor('debtToEquity', {
      header: 'D/E',
      cell: (info) => <NumCell v={info.getValue()} decimals={1} />,
    }),

    columnHelper.accessor('bookValue', {
      header: 'Book Value',
      cell: (info) => <NumCell v={info.getValue()} prefix="₹" />,
    }),

    columnHelper.accessor('priceToBook', {
      header: 'P/B',
      cell: (info) => <NumCell v={info.getValue()} decimals={1} />,
    }),

    columnHelper.accessor('priceToSales', {
      header: 'P/S',
      cell: (info) => <NumCell v={info.getValue()} decimals={2} />,
    }),

    columnHelper.accessor('revenueGrowth', {
      header: 'Rev Growth',
      cell: (info) => <PctCell v={info.getValue()} colored />,
    }),

    columnHelper.accessor('ebitdaGrowth', {
      header: 'EBITDA Growth',
      cell: (info) => <PctCell v={info.getValue()} colored />,
    }),

    columnHelper.accessor('profitGrowth', {
      header: 'Profit Growth',
      cell: (info) => <PctCell v={info.getValue()} colored />,
    }),

    columnHelper.accessor('marketCapGrowth', {
      header: 'MCap Growth',
      cell: (info) => <PctCell v={info.getValue()} colored />,
    }),

    columnHelper.accessor('cfoToEbitda', {
      header: 'CFO/EBITDA',
      cell: (info) => {
        const v = info.getValue();
        if (v === null) return <span className="text-gray-600">—</span>;
        const color = v >= 0 ? 'text-emerald-400' : 'text-red-400';
        return <span className={`text-xs font-medium ${color}`}>{v.toFixed(0)}%</span>;
      },
    }),

    columnHelper.accessor('cfoPat', {
      header: 'CFO/PAT',
      cell: (info) => {
        const v = info.getValue();
        if (v === null) return <span className="text-gray-600">—</span>;
        const color = v >= 0 ? 'text-emerald-400' : 'text-red-400';
        return <span className={`text-xs font-medium ${color}`}>{v.toFixed(0)}%</span>;
      },
    }),

    columnHelper.accessor('stage2', {
      header: 'Stage-2',
      cell: (info) => {
        const val = info.getValue();
        if (!val || val === 'NA') return <span className="text-gray-600 text-xs">—</span>;
        return (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${val === 'Yes'
            ? 'bg-emerald-950 text-emerald-400 border-emerald-800/50'
            : 'bg-red-950 text-red-400 border-red-800/50'
          }`}>
            {val}
          </span>
        );
      },
    }),

    columnHelper.accessor('saleAction', {
      header: 'Action',
      cell: (info) => {
        const val = info.getValue();
        if (!val) return <span className="text-gray-600 text-xs">—</span>;
        return (
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-950 text-amber-400 border border-amber-800/50">
            {val}
          </span>
        );
      },
    }),
  ];
}


function SectorTable({ stocks }: { stocks: Stock[] }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const columns = useMemo(() => buildColumns(), []);

  const table = useReactTable({
    data: stocks,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="overflow-x-auto rounded-b-xl border border-t-0 border-gray-700/50 bg-gray-900/20">
      <table className="w-full text-left" style={{ minWidth: '2400px' }}>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="bg-gray-800/60 border-b border-gray-700/40">
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className="px-3 py-2.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap cursor-pointer select-none hover:text-gray-200 transition-colors"
                  onClick={header.column.getToggleSortingHandler()}
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                  <SortIcon isSorted={header.column.getIsSorted()} />
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row, idx) => (
            <tr
              key={row.id}
              className={`border-t border-gray-800/40 transition-colors hover:bg-indigo-950/10 ${idx % 2 === 0 ? 'bg-gray-900/20' : 'bg-transparent'}`}
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-3 py-2.5 whitespace-nowrap">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


export function PortfolioTable({ sectors }: { sectors: SectorSummary[] }) {
  return (
    <div className="space-y-2">
      {sectors.map((sector) => (
        <SectorHeader key={sector.name} sector={sector} />
      ))}
    </div>
  );
}
