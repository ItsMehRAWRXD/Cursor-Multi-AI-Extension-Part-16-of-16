#include <stdio.h>
#include <string.h>
#include <ctype.h>

typedef enum {
    TOKEN_KEYWORD,
    TOKEN_IDENTIFIER,
    TOKEN_STRING,
    TOKEN_NUMBER,
    TOKEN_COMMENT,
    TOKEN_OPERATOR,
    TOKEN_WHITESPACE
} TokenType;

typedef struct {
    TokenType type;
    int start;
    int length;
} Token;

static const char* c_keywords[] = {
    "auto", "break", "case", "char", "const", "continue", "default", "do",
    "double", "else", "enum", "extern", "float", "for", "goto", "if",
    "int", "long", "register", "return", "short", "signed", "sizeof", "static",
    "struct", "switch", "typedef", "union", "unsigned", "void", "volatile", "while",
    "#include", "#define", "#ifdef", "#ifndef", "#endif", NULL
};

int is_keyword(const char* word, int len) {
    for (int i = 0; c_keywords[i]; i++) {
        if (strlen(c_keywords[i]) == len && strncmp(c_keywords[i], word, len) == 0) {
            return 1;
        }
    }
    return 0;
}

int tokenize_line(const char* line, Token* tokens, int max_tokens) {
    int token_count = 0;
    int pos = 0;
    int len = strlen(line);
    
    while (pos < len && token_count < max_tokens) {
        char c = line[pos];
        
        // Skip whitespace
        if (isspace(c)) {
            pos++;
            continue;
        }
        
        // Comments
        if (c == '/' && pos + 1 < len && line[pos + 1] == '/') {
            tokens[token_count].type = TOKEN_COMMENT;
            tokens[token_count].start = pos;
            tokens[token_count].length = len - pos;
            token_count++;
            break;
        }
        
        // String literals
        if (c == '"') {
            int start = pos++;
            while (pos < len && line[pos] != '"') {
                if (line[pos] == '\\') pos++; // Skip escaped chars
                pos++;
            }
            if (pos < len) pos++; // Skip closing quote
            
            tokens[token_count].type = TOKEN_STRING;
            tokens[token_count].start = start;
            tokens[token_count].length = pos - start;
            token_count++;
            continue;
        }
        
        // Numbers
        if (isdigit(c)) {
            int start = pos;
            while (pos < len && (isdigit(line[pos]) || line[pos] == '.')) pos++;
            
            tokens[token_count].type = TOKEN_NUMBER;
            tokens[token_count].start = start;
            tokens[token_count].length = pos - start;
            token_count++;
            continue;
        }
        
        // Identifiers and keywords
        if (isalpha(c) || c == '_' || c == '#') {
            int start = pos;
            while (pos < len && (isalnum(line[pos]) || line[pos] == '_')) pos++;
            
            TokenType type = is_keyword(line + start, pos - start) ? TOKEN_KEYWORD : TOKEN_IDENTIFIER;
            tokens[token_count].type = type;
            tokens[token_count].start = start;
            tokens[token_count].length = pos - start;
            token_count++;
            continue;
        }
        
        // Operators
        tokens[token_count].type = TOKEN_OPERATOR;
        tokens[token_count].start = pos;
        tokens[token_count].length = 1;
        token_count++;
        pos++;
    }
    
    return token_count;
}

void print_highlighted_line(const char* line) {
    Token tokens[64];
    int token_count = tokenize_line(line, tokens, 64);
    int pos = 0;
    
    for (int i = 0; i < token_count; i++) {
        // Print any text before this token
        while (pos < tokens[i].start) {
            putchar(line[pos++]);
        }
        
        // Print token with color codes
        switch (tokens[i].type) {
            case TOKEN_KEYWORD:
                printf("\033[34m"); // Blue
                break;
            case TOKEN_STRING:
                printf("\033[32m"); // Green
                break;
            case TOKEN_NUMBER:
                printf("\033[33m"); // Yellow
                break;
            case TOKEN_COMMENT:
                printf("\033[90m"); // Gray
                break;
            default:
                break;
        }
        
        for (int j = 0; j < tokens[i].length; j++) {
            putchar(line[pos++]);
        }
        
        if (tokens[i].type != TOKEN_IDENTIFIER && tokens[i].type != TOKEN_OPERATOR) {
            printf("\033[0m"); // Reset color
        }
    }
    
    // Print remaining text
    while (pos < strlen(line)) {
        putchar(line[pos++]);
    }
}