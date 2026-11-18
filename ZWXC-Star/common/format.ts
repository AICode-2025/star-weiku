/** 展示格式化工具（纯函数，无副作用） */
export function formatMoney(value: number | string | undefined): string {
	const n = Number(value || 0)
	return (Math.round(n * 100) / 100).toFixed(2)
}

export function formatDate(ts: number | string | undefined): string {
	if (!ts) return ''
	const d = typeof ts === 'number' ? new Date(ts) : new Date(ts.replace(/-/g, '/'))
	if (isNaN(d.getTime())) return String(ts)
	const p = (n: number) => (n < 10 ? '0' + n : String(n))
	return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export function maskPhone(phone: string | undefined): string {
	if (!phone || phone.length < 7) return phone || ''
	return phone.slice(0, 3) + '****' + phone.slice(-4)
}
