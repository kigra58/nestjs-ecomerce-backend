import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
    @ApiProperty({ description: 'Reset token' })
    @IsString()
    @IsNotEmpty()
    token: string;

    @ApiProperty({ example: 'newpassword123', description: 'New password' })
    @IsString()
    @MinLength(6)
    password: string;
}
