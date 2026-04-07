import React, { useState, useEffect, useRef } from 'react';
import { 
  format, addMonths, subMonths, startOfMonth, endOfMonth, 
  startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays, 
  isWithinInterval, isBefore, parseISO, startOfDay
} from 'date-fns';
import { ChevronLeft, ChevronRight, Upload, CalendarDays, Trash2, Plus, Palette, Download } from 'lucide-react';


const THEMES = [
  { name: 'FROST', class: 'theme-frost', image: 'https://images.unsplash.com/photo-1478719059408-592965723cbc?auto=format&fit=crop&q=80&w=2000' }, 
  { name: 'BLUSH', class: 'theme-blush', image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=2000' }, 
  { name: 'MINT', class: 'theme-mint', image: 'https://images.unsplash.com/photo-1462524500090-89443873e2b4?auto=format&fit=crop&q=80&w=2000' },   
  { name: 'LILAC', class: 'theme-lilac', image: 'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&q=80&w=2000' }, 
  { name: 'AMBER', class: 'theme-amber', image: 'https://images.unsplash.com/photo-1476820865390-c52aeebb9891?auto=format&fit=crop&q=80&w=2000' }, 
  { name: 'COPPER', class: 'theme-copper', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=2000' } 
];

const EVENT_TYPES = [
  { id: 'general', icon: '📝', label: 'Note' },
  { id: 'deadline', icon: '⏳', label: 'Deadline' },
  { id: 'holiday', icon: '🏖️', label: 'Trip' },
  { id: 'birthday', icon: '🎂', label: 'Birthday' },
];

export default function WallCalendar() {
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const fileInputRef = useRef(null);
  const [newEventText, setNewEventText] = useState("");
  const [selectedEventType, setSelectedEventType] = useState('general');

  
  const [themeIndex, setThemeIndex] = useState(() => {
    const savedTheme = localStorage.getItem('calendarThemeIndex');
    return savedTheme ? parseInt(savedTheme) : 0;
  });
  
  const [customImage, setCustomImage] = useState(() => {
    return localStorage.getItem('customCalendarImage') || null;
  });

  const [events, setEvents] = useState(() => {
    const savedEvents = localStorage.getItem('calendarEventsData');
    return savedEvents ? JSON.parse(savedEvents) : [];
  });

  const currentTheme = THEMES[themeIndex];

  
  useEffect(() => {
    localStorage.setItem('calendarEventsData', JSON.stringify(events));
  }, [events]);

  
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') prevMonth();
      if (e.key === 'ArrowRight') nextMonth();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentDate]); 

  const toggleTheme = () => {
    const nextIndex = (themeIndex + 1) % THEMES.length;
    setThemeIndex(nextIndex);
    localStorage.setItem('calendarThemeIndex', nextIndex);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomImage(reader.result);
        try { localStorage.setItem('customCalendarImage', reader.result); } 
        catch (err) { console.warn("Image too large for local storage."); }
      };
      reader.readAsDataURL(file);
    }
  };

  const clearCustomImage = () => {
    setCustomImage(null);
    localStorage.removeItem('customCalendarImage');
  };

  const handleAddEvent = () => {
    if (!startDate || !newEventText.trim()) return;

    const newEvent = {
      id: Date.now().toString(),
      start: startOfDay(startDate).toISOString(),
      end: endDate ? startOfDay(endDate).toISOString() : startOfDay(startDate).toISOString(),
      text: newEventText.trim(),
      type: selectedEventType
    };

    setEvents([...events, newEvent]);
    setNewEventText("");
  };

  const handleDeleteEvent = (id) => {
    setEvents(events.filter(e => e.id !== id));
  };

 
  const exportData = () => {
    if (events.length === 0) {
        alert("No events to export!");
        return;
    }
    const dataStr = JSON.stringify(events, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const linkElement = document.createElement('a');
    linkElement.href = url;
    linkElement.download = `calendar_backup_${format(new Date(), 'yyyy_MM_dd')}.json`;
    document.body.appendChild(linkElement);
    linkElement.click();
    document.body.removeChild(linkElement);
    URL.revokeObjectURL(url);
  };

  const getDisplayEvents = () => {
    return events.filter(e => {
      const eStart = parseISO(e.start);
      const eEnd = parseISO(e.end);
      if (startDate) {
        const checkEnd = endDate || startDate;
        return (eStart <= checkEnd && eEnd >= startDate);
      }
      return isSameMonth(eStart, currentDate) || isSameMonth(eEnd, currentDate);
    }).sort((a, b) => parseISO(a.start) - parseISO(b.start));
  };

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  
  
  const jumpToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setStartDate(today);
    setEndDate(null);
  };

  const onDateClick = (day) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(day);
      setEndDate(null);
    } else if (startDate && !endDate) {
      if (isBefore(day, startDate)) {
        setStartDate(day);
      } else {
        setEndDate(day);
      }
    }
  };

  
  const daysInCurrentMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const currentDayOfMonth = isSameMonth(currentDate, new Date()) ? new Date().getDate() : (isBefore(currentDate, new Date()) ? daysInCurrentMonth : 0);
  const monthProgress = (currentDayOfMonth / daysInCurrentMonth) * 100;

  const renderCells = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDateGrid = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDateGrid = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const rows = [];
    let days = [];
    let day = startDateGrid;

    while (day <= endDateGrid) {
      for (let i = 0; i < 7; i++) {
        const cloneDay = day;
        const isSelectedStart = startDate && isSameDay(day, startDate);
        const isSelectedEnd = endDate && isSameDay(day, endDate);
        const isWithinSelection = startDate && endDate && isWithinInterval(day, { start: startDate, end: endDate });
        const isCurrentMonth = isSameMonth(day, monthStart);
        
        const dayEvents = events.filter(e => 
          isWithinInterval(day, { start: parseISO(e.start), end: parseISO(e.end) })
        );

        days.push(
          <div 
            key={day} 
            onClick={() => onDateClick(cloneDay)}
            className={`
              aspect-square flex flex-col justify-start items-center cursor-pointer transition-all duration-200 rounded-xl pt-2 relative border border-transparent
              ${!isCurrentMonth ? 'opacity-0 pointer-events-none' : ''} 
              ${isCurrentMonth && !isSelectedStart && !isSelectedEnd && !isWithinSelection ? 'hover:border-theme-accent/50 text-gray-800 bg-white' : ''}
              ${(isSelectedStart || isSelectedEnd) ? 'bg-theme-accent text-white shadow-md' : ''}
              ${isWithinSelection && !isSelectedStart && !isSelectedEnd ? 'bg-theme-accent-light text-theme-accent' : ''}
            `}
          >
            <span className="text-sm font-medium z-10">{format(day, 'd')}</span>
            
            {dayEvents.length > 0 && isCurrentMonth && (
              <div className="flex gap-1 mt-1 text-sm z-10">
                {dayEvents.slice(0, 3).map((e, idx) => {
                  const typeObj = EVENT_TYPES.find(t => t.id === e.type);
                  return <span key={idx}>{typeObj?.icon}</span>;
                })}
                {dayEvents.length > 3 && <span>+</span>}
              </div>
            )}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(<div className="grid grid-cols-7 gap-3 mb-3" key={day}>{days}</div>);
      days = [];
    }
    return <div>{rows}</div>;
  };

  const displayImage = customImage || currentTheme.image;
  const displayEvents = getDisplayEvents();

  return (
    <div className={`relative min-h-screen bg-theme-bg transition-colors duration-1000 py-10 px-4 sm:px-8 flex flex-col items-center ${currentTheme.class}`}>
      
     
      <div className="absolute top-0 left-0 w-full h-1.5 bg-black/5 z-50 overflow-hidden">
        <div 
          className="h-full bg-theme-accent transition-all duration-1000 ease-out" 
          style={{ width: `${monthProgress}%` }}
        ></div>
      </div>

      <div className="max-w-6xl w-full">
        <div className="relative w-full h-[300px] sm:h-[400px] rounded-t-2xl rounded-b-md overflow-hidden shadow-lg mb-6 group">
          <div className="absolute top-0 w-full flex justify-around px-8 z-20 pt-2 opacity-50">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="w-3 h-8 border-2 border-white/40 rounded-full bg-white/20 backdrop-blur-sm shadow-sm -mt-4"></div>
            ))}
          </div>
          <img key={displayImage} src={displayImage} alt="Calendar Hero" className="w-full h-full object-cover animate-fade-in" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
          
          <h1 className="absolute bottom-6 left-8 font-serif text-5xl sm:text-6xl text-white drop-shadow-md">
            {format(currentDate, 'yyyy')} {format(currentDate, 'MMMM').toUpperCase()}
          </h1>

          {customImage && (
            <button onClick={clearCustomImage} className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500">
              <Trash2 size={18} />
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
          <div className="flex items-center gap-4">
            <button onClick={prevMonth} className="p-2 bg-white rounded-lg border border-gray-200 hover:border-theme-accent transition shadow-sm text-gray-600"><ChevronLeft size={20}/></button>
            <span className="font-serif text-2xl tracking-widest text-gray-800 text-center min-w-[200px]">
              {format(currentDate, 'MMMM').toUpperCase()} {format(currentDate, 'yyyy')}
            </span>
            <button onClick={nextMonth} className="p-2 bg-white rounded-lg border border-gray-200 hover:border-theme-accent transition shadow-sm text-gray-600"><ChevronRight size={20}/></button>
            
            
            <button 
              onClick={jumpToToday} 
              className="ml-2 px-4 py-1.5 bg-theme-accent-light text-theme-accent text-sm font-bold rounded-full hover:bg-theme-accent hover:text-white transition shadow-sm"
            >
              TODAY
            </button>
          </div>

          <div className="flex gap-4 items-center flex-wrap justify-end">
            <button onClick={toggleTheme} className="flex items-center gap-2 px-4 py-2 rounded-full border border-theme-accent text-theme-accent text-sm font-medium hover:bg-theme-accent hover:text-white transition-all duration-300 bg-white shadow-sm">
              <Palette size={16} /> {currentTheme.name}
            </button>
            
           
            <button onClick={exportData} className="flex items-center gap-2 px-4 py-2 rounded-full border border-theme-accent text-theme-accent text-sm font-medium hover:bg-theme-accent hover:text-white transition-all duration-300 bg-white shadow-sm" title="Backup Events">
              <Download size={16} /> Export
            </button>

            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
            <button onClick={() => fileInputRef.current.click()} className="flex items-center gap-2 px-4 py-2 rounded-full border border-theme-accent text-theme-accent text-sm font-medium hover:bg-theme-accent hover:text-white transition-all duration-300 bg-white shadow-sm">
              <Upload size={16} /> Cover
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-4 bg-white rounded-2xl p-6 shadow-sm flex flex-col h-[600px]">
            <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-4">
               <div className="flex items-center gap-2 text-gray-800">
                 <CalendarDays size={20} className="text-theme-accent" />
                 <h2 className="font-serif text-xl">Agenda</h2>
               </div>
               {startDate && (
                 <button onClick={() => {setStartDate(null); setEndDate(null)}} className="text-xs text-gray-400 hover:text-theme-accent underline">
                   Clear Selection
                 </button>
               )}
            </div>
            
            <p className="text-xs font-bold tracking-wider text-gray-400 mb-4 uppercase">
              {startDate ? `Selected: ${format(startDate, 'MMM d')}${endDate ? ` - ${format(endDate, 'MMM d')}` : ''}` : `All Events in ${format(currentDate, 'MMMM')}`}
            </p>
            
            <div className="flex-grow overflow-y-auto pr-2 space-y-3 mb-4">
              {displayEvents.length === 0 ? (
                <div className="text-center text-sm text-gray-400 italic mt-10">No events found for this selection.</div>
              ) : (
                displayEvents.map(event => {
                  const typeObj = EVENT_TYPES.find(t => t.id === event.type);
                  return (
                    <div key={event.id} className="bg-theme-bg p-3 rounded-lg border border-theme-accent-light group relative">
                      <div className="flex items-center gap-2 mb-1">
                        <span>{typeObj?.icon}</span>
                        <span className="text-xs font-bold text-gray-500 uppercase">
                          {isSameDay(parseISO(event.start), parseISO(event.end)) 
                            ? format(parseISO(event.start), 'MMM d') 
                            : `${format(parseISO(event.start), 'MMM d')} - ${format(parseISO(event.end), 'MMM d')}`}
                        </span>
                      </div>
                      <p className="text-sm text-gray-800">{event.text}</p>
                      <button onClick={() => handleDeleteEvent(event.id)} className="absolute top-3 right-3 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {startDate ? (
              <div className="border-t border-gray-100 pt-4 mt-auto">
                <textarea 
                  value={newEventText}
                  onChange={(e) => setNewEventText(e.target.value)}
                  placeholder="What's happening?"
                  className="w-full h-20 p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm mb-3 focus:outline-none focus:ring-1 focus:ring-theme-accent resize-none"
                />
                <div className="flex justify-between items-center">
                  <div className="flex gap-2">
                    {EVENT_TYPES.map(type => (
                      <button 
                        key={type.id}
                        onClick={() => setSelectedEventType(type.id)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all
                          ${selectedEventType === type.id ? 'bg-theme-accent-light ring-2 ring-theme-accent' : 'bg-gray-100 hover:bg-gray-200'}
                        `}
                        title={type.label}
                      >
                        {type.icon}
                      </button>
                    ))}
                  </div>
                  <button 
                    onClick={handleAddEvent}
                    disabled={!newEventText.trim()}
                    className="flex items-center gap-1 bg-theme-accent text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-opacity-90 disabled:opacity-50 transition-all"
                  >
                    <Plus size={16} /> Add
                  </button>
                </div>
              </div>
            ) : (
              <div className="border border-dashed border-gray-300 rounded-lg p-4 text-center text-sm text-gray-400 bg-gray-50 mt-auto">
                Select a date on the calendar to add an event or note.
              </div>
            )}
          </div>

          <div className="lg:col-span-8 bg-white/80 backdrop-blur-md rounded-2xl p-8 shadow-sm h-[600px] flex flex-col">
            <div className="grid grid-cols-7 mb-4">
              {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((day, i) => (
                <div key={i} className="text-center text-xs font-bold tracking-widest text-gray-400">
                  {day}
                </div>
              ))}
            </div>
            <div className="flex-grow flex flex-col justify-between">
               {renderCells()}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}