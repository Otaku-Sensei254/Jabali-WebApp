import React, { useState, useEffect } from 'react';
import { fetchChildrenBooks, fetchBookContent } from '../services/StoryService';
import { FaPlay, FaPause, FaStop, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import '../../styles/storybook.css';

const StoryBook = () => {
    const [books, setBooks] = useState([]);
    const [selectedBook, setSelectedBook] = useState(null);
    const [storyContent, setStoryContent] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [speaking, setSpeaking] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);
    const [speech, setSpeech] = useState(null);

    useEffect(() => {
        const loadBooks = async () => {
            try {
                setLoading(true);
                const booksData = await fetchChildrenBooks();
                setBooks(booksData);
            } catch (err) {
                setError('Failed to load books');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        loadBooks();
    }, []);

    const selectBook = async (book) => {
        try {
            setLoading(true);
            setError(null);
            const content = await fetchBookContent(book.id);
            setSelectedBook(book);
            
            if (content && content.content) {
                setStoryContent(content.content);
                setCurrentPage(0); // Reset to first page when loading new book
            } else {
                setError('Story content not available. Please try another book.');
                setStoryContent(null);
            }
        } catch (err) {
            setError('Failed to load story content. Please try again later.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getCurrentPageContent = () => {
        if (!storyContent || !storyContent[currentPage]) return null;
        return storyContent[currentPage];
    };

    const totalPages = () => {
        return storyContent ? storyContent.length : 0;
    };

    const clearSelection = () => {
        // Stop any ongoing speech and clear selection
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        setSelectedBook(null);
        setStoryContent(null);
        setSpeaking(false);
        setSpeech(null);
        setError(null);
        setCurrentPage(0);
    };

    const startSpeaking = () => {
        const currentContent = getCurrentPageContent();
        if (!currentContent) return;

        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(currentContent.text);
            utterance.onend = () => setSpeaking(false);
            utterance.onerror = () => {
                setSpeaking(false);
                setError('Text-to-speech failed');
            };
            setSpeech(utterance);
            window.speechSynthesis.speak(utterance);
            setSpeaking(true);
        } else {
            setError('Text-to-speech is not supported in your browser');
        }
    };

    const pauseSpeaking = () => {
        if (window.speechSynthesis) {
            window.speechSynthesis.pause();
            setSpeaking(false);
        }
    };

    const stopSpeaking = () => {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
            setSpeaking(false);
        }
    };

    useEffect(() => {
        // Clean up speech synthesis when component unmounts
        return () => {
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    return (
        <div className="storybook-container">
            <h2>Interactive Storybooks</h2>
            
            {error && <div className="error-message">{error}</div>}
            
            {loading && <div className="loading">Loading...</div>}

            {selectedBook ? (
                <>
                    <div className="controls">
                        <button className="control-btn back-btn" onClick={clearSelection}>
                            <FaArrowLeft /> Back to books
                        </button>
                        
                        {storyContent && (
                            <>
                                <button 
                                    className="control-btn"
                                    onClick={speaking ? pauseSpeaking : startSpeaking}
                                    disabled={!getCurrentPageContent()}
                                >
                                    {speaking ? <><FaPause /> Pause</> : <><FaPlay /> Read Aloud</>}
                                </button>
                                {speaking && (
                                    <button className="control-btn" onClick={stopSpeaking}>
                                        <FaStop /> Stop
                                    </button>
                                )}
                            </>
                        )}
                    </div>

                    <div className="book-content">
                        <h3>{selectedBook.title}</h3>
                        <p className="book-description">{selectedBook.description}</p>
                        <p className="age-range">Age: {selectedBook.age_range}</p>
                        
                        {getCurrentPageContent() ? (
                            <>
                                <div className="story-page">
                                    {getCurrentPageContent().image && (
                                        <div className="story-image">
                                            <img 
                                                src={getCurrentPageContent().image} 
                                                alt={`Page ${currentPage + 1}`}
                                            />
                                        </div>
                                    )}
                                    <div className="story-text">
                                        {getCurrentPageContent().text}
                                    </div>
                                </div>
                                
                                <div className="pagination">
                                    <button 
                                        className="page-btn"
                                        disabled={currentPage === 0}
                                        onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                                    >
                                        <FaArrowLeft /> Previous Page
                                    </button>
                                    <span>Page {currentPage + 1} of {totalPages()}</span>
                                    <button 
                                        className="page-btn"
                                        disabled={currentPage === totalPages() - 1}
                                        onClick={() => setCurrentPage(p => Math.min(totalPages() - 1, p + 1))}
                                    >
                                        Next Page <FaArrowRight />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <p>Story content not available.</p>
                        )}
                    </div>
                </>
            ) : (
                <div className="books-grid">
                    {books.map(book => (
                        <div 
                            key={book.id} 
                            className="book-card"
                            onClick={() => selectBook(book)}
                        >
                            {book.thumbnail ? (
                                <img src={book.thumbnail} alt={book.title} />
                            ) : (
                                <div className="no-cover">📚</div>
                            )}
                            <h3>{book.title}</h3>
                            <p>{book.authorNames || ''}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default StoryBook;