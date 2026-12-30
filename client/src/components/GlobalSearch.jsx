import { useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { FolderOpen, SearchIcon, SquareCheckBig } from 'lucide-react'

const MAX_RESULTS_PER_GROUP = 5;

const GlobalSearch = () => {

    const navigate = useNavigate();
    const currentWorkspace = useSelector((state) => state.workspace?.currentWorkspace || null);

    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);

    const term = query.trim().toLowerCase();

    const groups = useMemo(() => {
        if (!term) return [];

        const matches = (...fields) => fields.some((field) => field?.toLowerCase().includes(term));
        const projects = currentWorkspace?.projects || [];

        const projectResults = projects
            .filter((project) => matches(project.name, project.description))
            .slice(0, MAX_RESULTS_PER_GROUP)
            .map((project) => ({
                id: project.id,
                title: project.name,
                url: `/projectsDetail?id=${project.id}&tab=tasks`,
            }));

        const taskResults = projects
            .flatMap((project) => (project.tasks || []).map((task) => ({ task, project })))
            .filter(({ task }) => matches(task.title, task.description))
            .slice(0, MAX_RESULTS_PER_GROUP)
            .map(({ task, project }) => ({
                id: task.id,
                title: task.title,
                subtitle: project.name,
                url: `/taskDetails?projectId=${project.id}&taskId=${task.id}`,
            }));

        return [
            { label: 'Projects', icon: FolderOpen, results: projectResults },
            { label: 'Tasks', icon: SquareCheckBig, results: taskResults },
        ].filter((group) => group.results.length > 0);
    }, [term, currentWorkspace]);

    const reset = () => {
        setQuery('');
        setIsOpen(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const firstResult = groups[0]?.results[0];
        if (!firstResult) return;
        navigate(firstResult.url);
        reset();
    };

    // Close only when focus leaves the whole search, so results stay reachable with Tab
    const handleBlur = (e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setIsOpen(false);
    };

    return (
        <form role="search" onSubmit={handleSubmit} onBlur={handleBlur} onKeyDown={(e) => e.key === 'Escape' && setIsOpen(false)} className="relative flex-1 max-w-sm">
            <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-400 size-3.5" />
            <input
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setIsOpen(true); }}
                onFocus={() => setIsOpen(true)}
                aria-label="Search projects and tasks"
                placeholder="Search projects, tasks..."
                className="pl-8 pr-4 py-2 w-full bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 rounded-md text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition"
            />

            {isOpen && term && (
                // preventDefault keeps the input focused, so the list is still open when the click lands
                <div onMouseDown={(e) => e.preventDefault()} className="absolute left-0 right-0 top-full mt-2 z-50 max-h-96 overflow-y-auto py-2 bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 rounded-md shadow-lg">
                    {groups.length === 0 && (
                        <p className="px-3 py-2 text-sm text-gray-500 dark:text-zinc-400">No projects or tasks found</p>
                    )}
                    {groups.map((group) => (
                        <div key={group.label}>
                            <p className="px-3 py-1 text-xs font-medium text-gray-500 dark:text-zinc-400">{group.label}</p>
                            {group.results.map((result) => (
                                <Link key={result.id} to={result.url} onClick={reset} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-zinc-800 focus:outline-none focus:bg-gray-100 dark:focus:bg-zinc-800">
                                    <group.icon className="size-3.5 flex-shrink-0 text-gray-400 dark:text-zinc-400" />
                                    <span className="truncate">{result.title}</span>
                                    {result.subtitle && (
                                        <span className="ml-auto max-w-2/5 truncate text-xs text-gray-500 dark:text-zinc-400">{result.subtitle}</span>
                                    )}
                                </Link>
                            ))}
                        </div>
                    ))}
                </div>
            )}
        </form>
    )
}

export default GlobalSearch
