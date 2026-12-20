'use strict';

class EvoChart {
    constructor(root, rows) {
        this.rows = rows;
        const low = Math.min(...rows.map(r => r[3]));
        const high = Math.max(...rows.map(r => r[2]));
        const step = Math.ceil((high - low) / 400) * 100 || 100;
        const bottom = Math.floor(low / step) * step;
        const top = Math.ceil(high / step) * step;
        const percent = n => (100 * n / (top - bottom)) + '%';
        for (let level = bottom; level <= top; level += step) {
            const tick = document.createElement('div');
            tick.className = 'tick';
            tick.style.top = percent(top - level);
            tick.appendChild(document.createElement('span')).textContent = level;
            root.append(tick);
        }
        this.bars = rows.map(([,o,h,l,c],i) => {
            const bar = document.createElement('button');
            bar.className = o > c ? 'bar down' : 'bar';
            bar.setAttribute('aria-label', 'Period '+(i+1)+', open '+o+', high '+h+', low '+l+', close '+c);
            bar.style.setProperty('--high',percent(top-h));
            bar.style.setProperty('--span',percent(h-l));
            bar.style.setProperty('--top',percent(top-Math.max(o,c)));
            bar.style.setProperty('--size',percent(Math.abs(o-c)));
            bar.onclick = () => this.select(i);
            root.append(bar);
            return bar;
        });
        root.onkeydown = e => {
            if (!['ArrowRight','ArrowLeft','Home','End'].includes(e.key)) return;
            e.preventDefault();
            const next = {ArrowRight:this.index+1, ArrowLeft:this.index-1, Home:0, End:rows.length-1};
            this.select(next[e.key], true);
        };
        document.getElementById('prev').onclick = () => this.select(this.index-1);
        document.getElementById('next').onclick = () => this.select(this.index+1);
        this.select(4);
    }

    select(index, focus=false) {
        this.index = Math.min(Math.max(0,index),this.rows.length-1);
        this.bars.forEach((bar,i) => {
            bar.setAttribute('aria-pressed', String(this.index===i));
            bar.tabIndex = this.index===i ? 0 : -1;
        });
        if (focus) this.bars[this.index].focus();
        const [,o,h,l,c] = this.rows[this.index];
        const move = document.getElementById('move');
        move.textContent = (c<o?'−':'+')+Math.abs(100*(c-o)/o).toFixed(2)+'%';
        move.classList.toggle('down',c<o);
        document.getElementById('period').textContent = 'Period '+(this.index+1);
        document.getElementById('prev').disabled = this.index===0;
        document.getElementById('next').disabled = this.index===this.rows.length-1;
        const list = document.querySelector('dl');
        list.replaceChildren();
        for (const [name,value] of Object.entries({Open:o,High:h,Low:l,Close:c})) {
            const item = document.createElement('div');
            item.appendChild(document.createElement('dt')).textContent = name;
            item.appendChild(document.createElement('dd')).textContent = value;
            list.append(item);
        }
    }
}
