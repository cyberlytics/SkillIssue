```mermaid
classDiagram
    
    class User{
        id : integer
        alias : string
        region : string
        (optional : ip)
    }

    class Ranking{
        id : integer
        wins : integer
        losses : integer
        User : $ref
    }

    Ranking "*" --* "1" User 
```
