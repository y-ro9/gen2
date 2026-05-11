import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, Sparkles, Download, X, Plus, Image as ImageIcon, 
  Loader2, AlertCircle, CheckCircle, Users, User, Layers
} from 'lucide-react';
import { clsx } from 'clsx';

// Types
interface CharacterImage {
  id: string;
  file: File;
  preview: string;
  name: string;
}

interface GeneratedImage {
  prompt: string;
  url: string;
  isLoading: boolean;
  error?: string;
}

type TabType = 'single-single' | 'single-batch' | 'multi-batch';

// File to Base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

// Generate unique ID
const generateId = () => Math.random().toString(36).substring(2, 15);

// Tab Button Component
const TabButton = ({ 
  active, 
  onClick, 
  icon: Icon, 
  label, 
  description 
}: { 
  active: boolean; 
  onClick: () => void; 
  icon: React.ElementType; 
  label: string; 
  description: string;
}) => (
  <button
    onClick={onClick}
    className={clsx(
      'tab-button flex-1 py-4 px-4 rounded-xl transition-all duration-300',
      active 
        ? 'glass-strong text-white active' 
        : 'text-gray-400 hover:text-white hover:bg-white/5'
    )}
  >
    <div className="flex items-center justify-center gap-3">
      <Icon className={clsx('w-5 h-5', active && 'text-purple-400')} />
      <div className="text-left">
        <div className="font-semibold text-sm">{label}</div>
        <div className="text-xs text-gray-500">{description}</div>
      </div>
    </div>
  </button>
);

// Image Drop Zone Component
const ImageDropZone = ({ 
  onDrop, 
  multiple = false,
  label,
  sublabel
}: { 
  onDrop: (files: File[]) => void; 
  multiple?: boolean;
  label: string;
  sublabel: string;
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    onDrop(files);
  }, [onDrop]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter(f => f.type.startsWith('image/'));
    onDrop(files);
  }, [onDrop]);

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={clsx(
        'drop-zone glass rounded-2xl p-8 border-2 border-dashed cursor-pointer',
        isDragging ? 'border-purple-500 bg-purple-500/10' : 'border-white/20 hover:border-purple-500/50'
      )}
    >
      <input
        type="file"
        accept="image/*"
        multiple={multiple}
        onChange={handleFileInput}
        className="hidden"
        id={`file-input-${label.replace(/\s/g, '-')}`}
      />
      <label 
        htmlFor={`file-input-${label.replace(/\s/g, '-')}`}
        className="flex flex-col items-center gap-4 cursor-pointer"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center">
          <Upload className="w-8 h-8 text-purple-400" />
        </div>
        <div className="text-center">
          <p className="font-semibold text-white">{label}</p>
          <p className="text-sm text-gray-400 mt-1">{sublabel}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="px-3 py-1 rounded-full bg-white/5">PNG</span>
          <span className="px-3 py-1 rounded-full bg-white/5">JPG</span>
          <span className="px-3 py-1 rounded-full bg-white/5">WEBP</span>
        </div>
      </label>
    </div>
  );
};

// Character Card Component
const CharacterCard = ({ 
  character, 
  onRemove, 
  onNameChange 
}: { 
  character: CharacterImage; 
  onRemove: () => void;
  onNameChange: (name: string) => void;
}) => (
  <motion.div
    layout
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.8 }}
    className="character-card glass rounded-xl p-3 relative group"
  >
    <button
      onClick={onRemove}
      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500/80 hover:bg-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
    >
      <X className="w-4 h-4 text-white" />
    </button>
    <div className="aspect-square rounded-lg overflow-hidden mb-2">
      <img 
        src={character.preview} 
        alt={character.name}
        className="w-full h-full object-cover"
      />
    </div>
    <input
      type="text"
      value={character.name}
      onChange={(e) => onNameChange(e.target.value)}
      placeholder="Character name"
      className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50"
    />
  </motion.div>
);

// Generated Image Card Component
const GeneratedImageCard = ({ 
  image, 
  index 
}: { 
  image: GeneratedImage; 
  index: number;
}) => (
  <motion.div
    layout
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1 }}
    className="glass-strong rounded-2xl overflow-hidden"
  >
    <div className="aspect-square relative bg-black/20">
      {image.isLoading ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
          <div className="spinner" />
          <p className="text-sm text-gray-400">Generating...</p>
        </div>
      ) : image.error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-red-400">
          <AlertCircle className="w-12 h-12" />
          <p className="text-sm text-center px-4">{image.error}</p>
        </div>
      ) : image.url ? (
        <>
          <img 
            src={image.url} 
            alt={image.prompt}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
            <a
              href={image.url}
              download={`generated-${Date.now()}.png`}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-500 hover:bg-purple-600 text-white text-sm font-medium transition-colors"
            >
              <Download className="w-4 h-4" />
              Download
            </a>
          </div>
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-gray-500">
          <ImageIcon className="w-12 h-12" />
        </div>
      )}
    </div>
    <div className="p-4">
      <p className="text-sm text-gray-300 line-clamp-2">{image.prompt}</p>
      {!image.isLoading && image.url && (
        <div className="flex items-center gap-1 mt-2 text-green-400 text-xs">
          <CheckCircle className="w-3 h-3" />
          <span>Generated successfully</span>
        </div>
      )}
    </div>
  </motion.div>
);

// Main App Component
export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('single-single');
  const [characters, setCharacters] = useState<CharacterImage[]>([]);
  const [prompts, setPrompts] = useState('');
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Handle image drop for single character
  const handleSingleImageDrop = useCallback((files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      setCharacters([{
        id: generateId(),
        file,
        preview: URL.createObjectURL(file),
        name: 'Character 1'
      }]);
    }
  }, []);

  // Handle image drop for multiple characters
  const handleMultiImageDrop = useCallback((files: File[]) => {
    const newCharacters = files.map((file, i) => ({
      id: generateId(),
      file,
      preview: URL.createObjectURL(file),
      name: `Character ${characters.length + i + 1}`
    }));
    setCharacters(prev => [...prev, ...newCharacters]);
  }, [characters.length]);

  // Remove character
  const removeCharacter = useCallback((id: string) => {
    setCharacters(prev => {
      const char = prev.find(c => c.id === id);
      if (char) URL.revokeObjectURL(char.preview);
      return prev.filter(c => c.id !== id);
    });
  }, []);

  // Update character name
  const updateCharacterName = useCallback((id: string, name: string) => {
    setCharacters(prev => prev.map(c => c.id === id ? { ...c, name } : c));
  }, []);

  // Clear all characters
  const clearCharacters = useCallback(() => {
    characters.forEach(c => URL.revokeObjectURL(c.preview));
    setCharacters([]);
  }, [characters]);

  // Generate images
  const handleGenerate = useCallback(async () => {
    if (characters.length === 0) {
      alert('Please upload at least one character image');
      return;
    }

    const promptLines = prompts.split('\n').filter(p => p.trim());
    if (promptLines.length === 0) {
      alert('Please enter at least one prompt');
      return;
    }

    setIsGenerating(true);
    
    // Initialize generated images with loading state
    const initialImages: GeneratedImage[] = promptLines.map(prompt => ({
      prompt: prompt.trim(),
      url: '',
      isLoading: true
    }));
    setGeneratedImages(initialImages);

    try {
      // Convert images to base64
      const base64Images = await Promise.all(
        characters.map(c => fileToBase64(c.file))
      );

      const mode = activeTab === 'multi-batch' ? 'multiple_characters' : 'single_character';
      
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referenceImages: base64Images,
          prompts: promptLines.map(p => p.trim()),
          mode,
          characterNames: characters.map(c => c.name)
        })
      });

      const data = await response.json();

      if (data.success) {
        setGeneratedImages(data.images.map((img: { prompt: string; url: string }) => ({
          prompt: img.prompt,
          url: img.url,
          isLoading: false,
          error: img.url ? undefined : 'Failed to generate'
        })));
      } else {
        throw new Error(data.error || 'Generation failed');
      }
    } catch (error) {
      console.error('Generation error:', error);
      setGeneratedImages(prev => prev.map(img => ({
        ...img,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Generation failed'
      })));
    } finally {
      setIsGenerating(false);
    }
  }, [characters, prompts, activeTab]);

  // Determine if we should show single or multi upload
  const isMultiMode = activeTab === 'multi-batch';
  const showBatchPrompts = activeTab !== 'single-single';

  return (
    <div className="min-h-screen">
      <div className="animated-bg" />
      
      {/* Header */}
      <header className="pt-8 pb-4 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-3 mb-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center glow-purple">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold font-display gradient-text">
              Character Studio
            </h1>
          </motion.div>
          <p className="text-gray-400 text-sm md:text-base max-w-xl mx-auto">
            AI-powered image generation with consistent character identities across multiple scenes
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 pb-12">
        <div className="max-w-6xl mx-auto">
          {/* Tabs */}
          <div className="flex gap-2 mb-8 p-1.5 glass rounded-2xl">
            <TabButton
              active={activeTab === 'single-single'}
              onClick={() => { setActiveTab('single-single'); clearCharacters(); setPrompts(''); setGeneratedImages([]); }}
              icon={User}
              label="Single Character"
              description="One prompt"
            />
            <TabButton
              active={activeTab === 'single-batch'}
              onClick={() => { setActiveTab('single-batch'); clearCharacters(); setPrompts(''); setGeneratedImages([]); }}
              icon={Layers}
              label="Single Character"
              description="Batch prompts"
            />
            <TabButton
              active={activeTab === 'multi-batch'}
              onClick={() => { setActiveTab('multi-batch'); clearCharacters(); setPrompts(''); setGeneratedImages([]); }}
              icon={Users}
              label="Multi Character"
              description="Batch prompts"
            />
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column - Input */}
            <div className="space-y-6">
              {/* Image Upload Section */}
              <div className="glass-strong rounded-3xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-lg flex items-center gap-2">
                    {isMultiMode ? <Users className="w-5 h-5 text-purple-400" /> : <User className="w-5 h-5 text-purple-400" />}
                    {isMultiMode ? 'Character Reference Images' : 'Character Reference Image'}
                  </h2>
                  {characters.length > 0 && (
                    <button
                      onClick={clearCharacters}
                      className="text-sm text-gray-400 hover:text-red-400 transition-colors"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {characters.length === 0 ? (
                  <ImageDropZone
                    onDrop={isMultiMode ? handleMultiImageDrop : handleSingleImageDrop}
                    multiple={isMultiMode}
                    label={isMultiMode ? "Drop character images here" : "Drop character image here"}
                    sublabel={isMultiMode ? "Upload multiple characters for group scenes" : "Upload a reference photo of your character"}
                  />
                ) : (
                  <div className="space-y-4">
                    <div className={clsx(
                      "grid gap-3",
                      characters.length === 1 ? "grid-cols-1 max-w-xs" : "grid-cols-2 sm:grid-cols-3"
                    )}>
                      <AnimatePresence>
                        {characters.map((char) => (
                          <CharacterCard
                            key={char.id}
                            character={char}
                            onRemove={() => removeCharacter(char.id)}
                            onNameChange={(name) => updateCharacterName(char.id, name)}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                    
                    {isMultiMode && (
                      <button
                        onClick={() => document.getElementById('add-more-input')?.click()}
                        className="w-full py-3 rounded-xl border-2 border-dashed border-white/20 hover:border-purple-500/50 text-gray-400 hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        <Plus className="w-5 h-5" />
                        Add more characters
                        <input
                          id="add-more-input"
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []);
                            handleMultiImageDrop(files);
                          }}
                          className="hidden"
                        />
                      </button>
                    )}

                    {!isMultiMode && (
                      <button
                        onClick={() => {
                          clearCharacters();
                        }}
                        className="w-full py-3 rounded-xl border-2 border-dashed border-white/20 hover:border-purple-500/50 text-gray-400 hover:text-white transition-all flex items-center justify-center gap-2"
                      >
                        <Upload className="w-5 h-5" />
                        Replace character image
                      </button>
                    )}

                    {isMultiMode && characters.length > 5 && (
                      <p className="text-xs text-amber-400 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        More than 5 characters may affect generation quality
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Prompts Section */}
              <div className="glass-strong rounded-3xl p-6">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  {showBatchPrompts ? 'Prompts (one per line)' : 'Prompt'}
                </h2>
                
                <textarea
                  value={prompts}
                  onChange={(e) => setPrompts(e.target.value)}
                  placeholder={
                    showBatchPrompts
                      ? "character running in a park\ncharacter eating ice cream\ncharacter reading a book\ncharacter playing guitar"
                      : "Describe the scene you want to generate..."
                  }
                  className="w-full h-40 bg-white/5 border border-white/10 rounded-xl p-4 text-white placeholder-gray-500 resize-none focus:outline-none focus:border-purple-500/50 transition-colors"
                />

                {showBatchPrompts && (
                  <p className="text-xs text-gray-500 mt-2">
                    {prompts.split('\n').filter(p => p.trim()).length} prompt(s) detected
                  </p>
                )}
              </div>

              {/* Generate Button */}
              <button
                onClick={handleGenerate}
                disabled={isGenerating || characters.length === 0}
                className={clsx(
                  "btn-primary w-full py-4 rounded-2xl font-semibold text-lg transition-all",
                  isGenerating || characters.length === 0
                    ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white glow-purple"
                )}
              >
                {isGenerating ? (
                  <span className="flex items-center justify-center gap-3">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Generate {showBatchPrompts ? 'All' : 'Image'}
                  </span>
                )}
              </button>
            </div>

            {/* Right Column - Output */}
            <div className="glass-strong rounded-3xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-lg flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-purple-400" />
                  Generated Images
                </h2>
                {generatedImages.some(img => img.url) && (
                  <span className="text-sm text-gray-400">
                    {generatedImages.filter(img => img.url).length} image(s)
                  </span>
                )}
              </div>

              {generatedImages.length === 0 ? (
                <div className="h-96 flex flex-col items-center justify-center text-gray-500">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4">
                    <ImageIcon className="w-10 h-10" />
                  </div>
                  <p>Generated images will appear here</p>
                  <p className="text-sm mt-1">Upload a character and enter a prompt to start</p>
                </div>
              ) : (
                <div className={clsx(
                  "grid gap-4",
                  generatedImages.length === 1 ? "grid-cols-1 max-w-md mx-auto" : "grid-cols-2"
                )}>
                  {generatedImages.map((img, i) => (
                    <GeneratedImageCard key={i} image={img} index={i} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Info Section */}
          <div className="mt-12 glass rounded-2xl p-6">
            <h3 className="font-semibold mb-3 text-purple-400">Tips for Best Results</h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-400">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-purple-400 font-semibold">1</span>
                </div>
                <p>Use clear, front-facing photos with good lighting for reference images</p>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-purple-400 font-semibold">2</span>
                </div>
                <p>For multiple characters, give each a unique name and reference them in prompts</p>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-purple-400 font-semibold">3</span>
                </div>
                <p>Be descriptive in prompts - include setting, action, mood, and style</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-gray-500 text-sm">
        <p>Powered by AI • No limits on creativity</p>
      </footer>
    </div>
  );
}
