"use client"

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react"
import Link from "next/link"
import { ArrowDownLeft, ArrowLeft, CarFront, Compass, DoorOpen, Layers, LocateFixed, MapPin, Minus, Plus, Search, X } from "lucide-react"
import type { ParkingArea, Entrance } from "@/lib/types"
import { getArabicUnitCode, getAvailableSpaces, getDirectionLabel, getLoadPercentage, getOccupancyStatus } from "@/lib/types"
import { ParkingDetailsDialog } from "@/components/parking-details-dialog"
import { useRealtimeParkingAreas } from "@/hooks/use-realtime-parking"

interface ParkingMapClientProps {
  parkingAreas: ParkingArea[]
  entrances: Entrance[]
}

type Point = { x: number; y: number }
type Filter = "all" | "available" | "moderate" | "full"
const arabic = new Intl.NumberFormat("ar-SA")
const status = {
  available: { label: "متاح بكثرة", color: "#147d64", background: "#e5f4eb" },
  moderate: { label: "ازدحام متوسط", color: "#925e0d", background: "#fff0d0" },
  full: { label: "إشغال مرتفع", color: "#b63d43", background: "#fce8e8" },
}
const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "الكل" }, { value: "available", label: "متاح بكثرة" },
  { value: "moderate", label: "متوسط" }, { value: "full", label: "مرتفع" },
]

// Normalized Web Mercator coordinates. No synthetic parking positions are inserted.
function project(lat: number, lon: number): Point {
  const phi = Math.max(-85.05112878, Math.min(85.05112878, lat)) * Math.PI / 180
  return { x: (lon + 180) / 360, y: (1 - Math.asinh(Math.tan(phi)) / Math.PI) / 2 }
}

function locationOf(record: { latitude: number | string | null; longitude: number | string | null }): Point | null {
  if (record.latitude == null || record.longitude == null || record.latitude === "" || record.longitude === "") return null
  const lat = Number(record.latitude), lon = Number(record.longitude)
  return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 85.05112878 && Math.abs(lon) <= 180
    ? project(lat, lon) : null
}

function fit(points: Point[], width: number, height: number) {
  if (!points.length) return { center: project(24.4675, 39.6115), zoom: 17 }
  const xs = points.map(p => p.x), ys = points.map(p => p.y)
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys)
  const scale = Math.min(Math.max(80, width - 144) / Math.max(maxX - minX, 0.0000001), Math.max(80, height - 144) / Math.max(maxY - minY, 0.0000001))
  return { center: { x: (minX + maxX) / 2, y: (minY + maxY) / 2 }, zoom: Math.max(3, Math.min(18, Math.floor(Math.log2(scale / 256)))) }
}

function matches(area: ParkingArea, query: string) {
  const normalized = query.trim().toLowerCase().replace(/[٠-٩]/g, c => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
  return [area.unit_code, getArabicUnitCode(area.unit_code), area.direction_ar, getDirectionLabel(area.direction), String(area.area_number)]
    .some(value => value?.toLowerCase().includes(normalized))
}

function Occupancy({ area }: { area: ParkingArea }) {
  const load = getLoadPercentage(area)
  const tone = status[getOccupancyStatus(load)]
  return <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
      <div className="h-full rounded-full transition-all" style={{ width: load + "%", backgroundColor: tone.color }} />
    </div>
    <span>{arabic.format(Math.round(load))}٪</span>
  </div>
}

export function ParkingMapClient({ parkingAreas: initialAreas, entrances }: ParkingMapClientProps) {
  const areas = useRealtimeParkingAreas(initialAreas)
  const [level, setLevel] = useState<"A" | "B">("A")
  const [filter, setFilter] = useState<Filter>("all")
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [showEntrances, setShowEntrances] = useState(true)
  const [tileFailed, setTileFailed] = useState(false)
  const mapRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ start: Point; center: Point } | null>(null)
  const [size, setSize] = useState({ width: 720, height: 650 })
  const allPoints = useMemo(() => [...initialAreas, ...entrances].flatMap(record => {
    const point = locationOf(record)
    return point ? [point] : []
  }), [initialAreas, entrances])
  const defaultView = useMemo(() => fit(allPoints, size.width, size.height), [allPoints, size])
  const [view, setView] = useState<{ center: Point; zoom: number } | null>(null)
  const currentView = view ?? defaultView
  const { center, zoom } = currentView
  const worldSize = 256 * 2 ** zoom
  const origin = { x: center.x * worldSize - size.width / 2, y: center.y * worldSize - size.height / 2 }
  const screenPoint = (point: Point) => ({ x: point.x * worldSize - origin.x, y: point.y * worldSize - origin.y })

  useEffect(() => {
    const element = mapRef.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const levelAreas = areas.filter(area => area.level === level)
  const visible = levelAreas.filter(area => matches(area, query) && (filter === "all" || getOccupancyStatus(getLoadPercentage(area)) === filter))
    .sort((a, b) => getAvailableSpaces(b) - getAvailableSpaces(a) || a.area_number - b.area_number)
  const selected = areas.find(area => area.id === selectedId) ?? null
  const total = levelAreas.reduce((n, a) => n + a.total_spaces, 0)
  const available = levelAreas.reduce((n, a) => n + getAvailableSpaces(a), 0)
  const load = total ? Math.round((total - available) / total * 100) : null

  const selectArea = (area: ParkingArea) => {
    setSelectedId(area.id)
    const point = locationOf(area)
    if (point) setView({ center: point, zoom: Math.max(zoom, 18) })
  }
  const changeLevel = (next: "A" | "B") => {
    setLevel(next); setSelectedId(null); setView(null); setDialogOpen(false)
  }
  const changeZoom = (delta: number) => {
    setView({ center, zoom: Math.max(3, Math.min(19, zoom + delta)) }); setTileFailed(false)
  }
  const reset = () => { setView(null); setTileFailed(false) }
  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || (event.target as HTMLElement).closest("button, a")) return
    drag.current = { start: { x: event.clientX, y: event.clientY }, center }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const { start, center: initial } = drag.current
    setView({ center: {
      x: Math.max(0, Math.min(1, initial.x - (event.clientX - start.x) / worldSize)),
      y: Math.max(0, Math.min(1, initial.y - (event.clientY - start.y) / worldSize))
    }, zoom })
  }

  // Render only visible tiles; no prefetch or bulk downloading.
  const tiles: { x: number; y: number; left: number; top: number }[] = []
  const tileCount = 2 ** zoom
  for (let y = Math.floor(origin.y / 256); y <= Math.floor((origin.y + size.height) / 256); y++) {
    if (y < 0 || y >= tileCount) continue
    for (let x = Math.floor(origin.x / 256); x <= Math.floor((origin.x + size.width) / 256); x++) {
      if (x < 0 || x >= tileCount) continue
      tiles.push({ x, y, left: x * 256 - origin.x, top: y * 256 - origin.y })
    }
  }

  return (
    <section className="overflow-hidden rounded-[24px] border border-[#dce4df] bg-white shadow-[0_12px_48px_rgba(23,53,45,.08)] text-[#18372f]">
      <div className="grid lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="order-2 flex min-w-0 flex-col border-t border-[#e3eae6] lg:order-1 lg:border-t-0 lg:border-l">
          <div className="space-y-5 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">استكشف المواقف</h2>
                <p className="mt-1 text-sm text-slate-500">اختر موقفًا للاطلاع على تفاصيله</p>
              </div>
              <span className="rounded-2xl bg-[#e8f1eb] p-3 text-[#147d64]"><CarFront size={23} /></span>
            </div>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#f1f5f2] p-1">
              {(["A", "B"] as const).map(floor => <button key={floor} type="button" aria-pressed={level === floor}
                onClick={() => changeLevel(floor)} className={"flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold transition " + (level === floor ? "bg-white shadow-sm text-[#147d64]" : "text-slate-500 hover:bg-white/60")}>
                <Layers size={15} /> الطابق {floor === "A" ? "أ" : "ب"}
              </button>)}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#eaf5ee] p-3.5">
                <p className="text-xs font-medium text-[#447762]">متاح في الطابق</p>
                <p className="mt-1 text-3xl font-bold tabular-nums text-[#147d64]">{total ? arabic.format(available) : "—"}</p>
              </div>
              <div className="rounded-xl bg-[#f4f5f2] p-3.5">
                <p className="text-xs font-medium text-slate-600">نسبة الإشغال والحجز</p>
                <p className="mt-1 text-3xl font-bold tabular-nums">{load === null ? "—" : arabic.format(load) + "٪"}</p>
              </div>
            </div>
            <label className="flex items-center gap-2 rounded-xl border border-[#dce4df] px-3 py-2.5 focus-within:ring-2 focus-within:ring-[#147d64]/30">
              <Search size={19} className="shrink-0 text-slate-400" />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث برقم الموقف أو الاتجاه" aria-label="البحث عن موقف" className="w-full min-w-0 bg-transparent text-sm outline-none" />
              {query && <button aria-label="مسح البحث" onClick={() => setQuery("")}><X size={16} /></button>}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {filters.map(item => <button key={item.value} type="button" aria-pressed={filter === item.value} onClick={() => setFilter(item.value)}
                className={"rounded-full border px-3 py-1.5 text-xs font-medium transition " + (filter === item.value ? "border-[#173f35] bg-[#173f35] text-white" : "border-[#e0e8e3] text-slate-600 hover:bg-[#f1f5f2]")}>{item.label}</button>)}
            </div>
          </div>
          <div className="flex items-center justify-between border-y border-[#edf0ed] bg-[#fafbf9] px-5 py-3 text-xs text-slate-500">
            <span>{arabic.format(visible.length)} وحدة موقف</span><span>الأكثر توفرًا أولًا</span>
          </div>
          <div className="max-h-[340px] min-h-[120px] flex-1 space-y-2 overflow-y-auto p-3 lg:max-h-[410px]">
            {visible.map(area => {
              const tone = status[getOccupancyStatus(getLoadPercentage(area))]
              return <button key={area.id} type="button" onClick={() => selectArea(area)} aria-pressed={selectedId === area.id}
                className={"w-full rounded-xl border p-3 text-right transition hover:border-[#87afa0] " + (selectedId === area.id ? "border-[#147d64] bg-[#f1f8f3]" : "border-[#e7ece8] bg-white")}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl text-sm font-bold" style={{ color: tone.color, background: tone.background }}>{getArabicUnitCode(area.unit_code)}</span>
                    <div><p className="font-bold">موقف {getArabicUnitCode(area.unit_code)}</p><p className="text-xs text-slate-500">{area.direction_ar || getDirectionLabel(area.direction)}</p></div>
                  </div>
                  <div className="text-left"><p className="font-bold" style={{ color: tone.color }}>{arabic.format(getAvailableSpaces(area))}</p><p className="text-[11px] text-slate-500">متاح</p></div>
                </div>
                <Occupancy area={area} />
              </button>
            })}
            {!visible.length && <div className="p-5 text-center text-sm text-slate-500">{areas.length ? "لا توجد مواقف تطابق البحث أو التصفية." : "لا تتوفر بيانات المواقف حاليًا."}</div>}
          </div>
          <Link href="/recommendations" className="flex items-center justify-between gap-2 border-t border-[#e3eae6] px-5 py-4 text-sm font-bold text-[#147d64] hover:bg-[#f4f8f5]">التوصيات الذكية <ArrowLeft size={17} /></Link>
        </aside>

        <div className="order-1 relative min-w-0 lg:order-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3eae6] bg-white px-4 py-3">
            <div className="flex items-center gap-2"><MapPin size={19} className="text-[#147d64]" /><div><h2 className="font-bold">المسجد النبوي</h2><p className="text-xs text-slate-500">المدينة المنورة · خريطة المواقف</p></div></div>
            <button type="button" onClick={() => setShowEntrances(value => !value)} aria-pressed={showEntrances} className={"flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold " + (showEntrances ? "border-[#b9d2c7] bg-[#edf5ef] text-[#147d64]" : "border-slate-200 text-slate-500")}><DoorOpen size={15} /> المداخل</button>
          </div>
          <div ref={mapRef} dir="ltr" aria-label="خريطة تفاعلية لمواقع المواقف، استخدم الأسهم للتحريك" tabIndex={0}
            onKeyDown={event => {
              if (event.target !== event.currentTarget) return
              const offsets: Record<string, Point> = { ArrowLeft: { x: -80, y: 0 }, ArrowRight: { x: 80, y: 0 }, ArrowUp: { x: 0, y: -80 }, ArrowDown: { x: 0, y: 80 } }
              const offset = offsets[event.key]
              if (!offset) return
              event.preventDefault()
              setView({ center: { x: Math.max(0, Math.min(1, center.x + offset.x / worldSize)), y: Math.max(0, Math.min(1, center.y + offset.y / worldSize)) }, zoom })
            }} className="relative isolate h-[440px] min-h-[360px] overflow-hidden bg-[#e9eee7] cursor-grab active:cursor-grabbing touch-none lg:h-[700px]"
            style={{ backgroundImage: "linear-gradient(#dbe3d9 1px, transparent 1px), linear-gradient(90deg, #dbe3d9 1px, transparent 1px)", backgroundSize: "40px 40px" }}
            onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }} onLostPointerCapture={() => { drag.current = null }}>
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              {tiles.map(tile => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={zoom + "/" + tile.x + "/" + tile.y} alt="" draggable={false} onError={() => setTileFailed(true)}
                  src={"https://tile.openstreetmap.org/" + zoom + "/" + tile.x + "/" + tile.y + ".png"} className="absolute block max-w-none select-none" width={256} height={256} style={{ left: tile.left, top: tile.top }} />
              ))}
            </div>
            {showEntrances && entrances.map(entrance => {
              const point = locationOf(entrance)
              if (!point) return null
              const pixel = screenPoint(point)
              return <a key={entrance.id} href={"https://www.google.com/maps/search/?api=1&query=" + entrance.latitude + "," + entrance.longitude} target="_blank" rel="noopener noreferrer" title={entrance.name_ar} aria-label={entrance.name_ar + " — فتح الموقع"}
                className="absolute z-10 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-lg border-2 border-white bg-[#8c7045] text-white shadow-md hover:scale-110" style={{ left: pixel.x, top: pixel.y }}><DoorOpen size={16} /></a>
            })}
            {visible.map(area => {
              const point = locationOf(area)
              if (!point) return null
              const pixel = screenPoint(point), tone = status[getOccupancyStatus(getLoadPercentage(area))]
              const active = selectedId === area.id
              return <button key={area.id} type="button" dir="rtl" aria-label={"موقف " + getArabicUnitCode(area.unit_code) + "، متاح " + arabic.format(getAvailableSpaces(area))} aria-pressed={active}
                onClick={() => { setSelectedId(area.id) }}
                className={"absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-lg border-[2px] border-white px-1.5 py-1 text-white shadow-[0_2px_10px_#20362b55] transition-transform hover:scale-110 focus-visible:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 " + (active ? "z-30 scale-110 ring-2 ring-[#18372f]" : "z-20")}
                style={{ left: pixel.x, top: pixel.y, background: tone.color }}>
                <span className="whitespace-nowrap text-[11px] font-bold">{getArabicUnitCode(area.unit_code)}</span><span className="rounded bg-black/15 px-1 text-[10px] font-bold tabular-nums">{arabic.format(getAvailableSpaces(area))}</span>
              </button>
            })}
            <div className="absolute left-3 top-3 z-40 flex flex-col gap-1.5">
              <div className="grid size-10 place-items-center rounded-xl border border-[#dce4df] bg-white text-[#18372f] shadow-sm"><Compass size={22} /></div>
              <div className="overflow-hidden rounded-xl border border-[#dce4df] bg-white shadow-sm">
                <button type="button" aria-label="تكبير الخريطة" disabled={zoom >= 19} onClick={() => changeZoom(1)} className="grid size-10 place-items-center hover:bg-slate-100 disabled:opacity-40"><Plus size={19} /></button>
                <button type="button" aria-label="تصغير الخريطة" disabled={zoom <= 3} onClick={() => changeZoom(-1)} className="grid size-10 place-items-center border-t border-slate-200 hover:bg-slate-100 disabled:opacity-40"><Minus size={19} /></button>
              </div>
              <button type="button" aria-label="عرض جميع المواقف" onClick={reset} className="grid size-10 place-items-center rounded-xl border border-[#dce4df] bg-white shadow-sm hover:bg-slate-100"><LocateFixed size={19} /></button>
            </div>
            <div dir="rtl" className="absolute right-3 top-3 z-40 max-w-[calc(100%-72px)] rounded-xl border border-[#dce4df] bg-white/95 p-2.5 shadow-sm">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                {Object.values(status).map(tone => <span key={tone.label} className="flex items-center gap-1 text-[11px] font-medium"><span className="size-2.5 rounded-full" style={{ background: tone.color }} />{tone.label}</span>)}
              </div>
              {tileFailed && <p className="mt-1 text-xs text-amber-800">تعذر تحميل بعض أجزاء الخريطة الأساسية.</p>}
            </div>
            {selected && selected.level === level && (
              <div dir="rtl" className="absolute bottom-8 right-3 left-3 z-40 rounded-2xl border border-[#dce4df] bg-white p-4 shadow-xl sm:left-auto sm:w-[300px]">
                <div className="flex items-start justify-between gap-2">
                  <div><h3 className="text-lg font-bold">موقف {getArabicUnitCode(selected.unit_code)}</h3><p className="text-xs text-slate-500">{selected.direction_ar || getDirectionLabel(selected.direction)} · {status[getOccupancyStatus(getLoadPercentage(selected))].label}</p></div>
                  <button type="button" aria-label="إغلاق تفاصيل الموقف" onClick={() => setSelectedId(null)} className="rounded-lg p-1.5 hover:bg-slate-100"><X size={18} /></button>
                </div>
                <p className="mt-3 text-sm"><strong className="text-2xl text-[#147d64]">{arabic.format(getAvailableSpaces(selected))}</strong> موقف متاح من {arabic.format(selected.total_spaces)}</p>
                <Occupancy area={selected} />
                <button type="button" onClick={() => setDialogOpen(true)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#173f35] py-2.5 text-sm font-bold text-white hover:bg-[#236052]">عرض التفاصيل <ArrowDownLeft size={15} /></button>
              </div>
            )}
            <div className="absolute bottom-0 left-0 right-0 z-40 flex flex-wrap justify-between gap-1 bg-white/90 px-2 py-1 text-[10px] text-slate-600">
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>
              <span dir="rtl">مواقع المواقف حسب بيانات النظام، وليست مخططًا رسميًا معتمدًا.</span>
            </div>
          </div>
        </div>
      </div>
      <ParkingDetailsDialog area={selected} open={dialogOpen} onOpenChange={setDialogOpen} />
    </section>
  )
}
